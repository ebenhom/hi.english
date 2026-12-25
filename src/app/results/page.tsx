import Link from "next/link";
import { BookOpen, PenLine, ClipboardList, MessageSquareText } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { fmtBand } from "@/lib/band";
import { SKILL_LABEL } from "@/lib/stats";
import { requiredModes, type ModesDone } from "@/lib/vocab-modes";
import Chip from "@/components/Chip";
import StatCard from "@/components/StatCard";

export const dynamic = "force-dynamic";
const fmt = (d: Date) => d.toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
const TABS = { tests: ["Đề và bài luyện", ClipboardList], vocab: ["Từ vựng", BookOpen], grammar: ["Ngữ pháp", PenLine] } as const;

export default async function Results({ searchParams }: { searchParams: Promise<{ tab?: string; skill?: string }> }) {
  const u = await requireUser();
  const sp = await searchParams;
  const tab = (sp.tab && sp.tab in TABS ? sp.tab : "tests") as keyof typeof TABS;
  const [attempts, wp, modeRows] = await Promise.all([
    prisma.attempt.findMany({
      where: { userId: u.id }, orderBy: { createdAt: "desc" }, take: 500,
      select: { id: true, createdAt: true, skill: true, score: true, total: true, band: true, grade: true, status: true, mode: true, feedback: true, testId: true, grammarLessonId: true, test: { select: { title: true } }, grammarLesson: { select: { id: true, title: true, topic: true } } },
    }),
    prisma.wordProgress.findMany({ where: { userId: u.id }, select: { box: true, word: { select: { setId: true } } } }),
    prisma.progress.findMany({ where: { userId: u.id, key: { startsWith: "vmodes:" } }, select: { key: true, data: true, updatedAt: true } }),
  ]);
  const testAttempts = attempts.filter((a) => a.testId);
  const gAttempts = attempts.filter((a) => a.grammarLessonId);
  // ngữ pháp: điểm cao nhất mỗi bài
  const gMap = new Map<string, { id: string; title: string; topic: string; best: number; n: number; last: Date; lastId: string }>();
  for (const a of gAttempts) {
    if (!a.grammarLesson || !a.total) continue;
    const pct = (a.score ?? 0) / a.total;
    const g = gMap.get(a.grammarLesson.id);
    if (!g) gMap.set(a.grammarLesson.id, { id: a.grammarLesson.id, title: a.grammarLesson.title, topic: a.grammarLesson.topic, best: pct, n: 1, last: a.createdAt, lastId: a.id });
    else { g.best = Math.max(g.best, pct); g.n++; }
  }
  const grammar = [...gMap.values()];
  // từ vựng: theo bộ
  const setIds = [...new Set([...wp.map((w) => w.word.setId), ...modeRows.map((r) => r.key.slice(7))])];
  const sets = await prisma.vocabSet.findMany({ where: { id: { in: setIds } }, select: { id: true, title: true, topic: true, level: true, words: { select: { word: true, example: true } } } });
  const vocab = sets.map((s) => {
    const learned = wp.filter((w) => w.word.setId === s.id && w.box >= 3).length;
    const studied = wp.filter((w) => w.word.setId === s.id).length;
    const need = requiredModes(s.words);
    const done = (modeRows.find((r) => r.key === `vmodes:${s.id}`)?.data ?? {}) as ModesDone;
    return { ...s, total: s.words.length, learned, studied, need: need.length, doneModes: need.filter((m) => done[m]).length };
  }).sort((a, b) => b.doneModes - a.doneModes || b.learned - a.learned);
  const learnedAll = wp.filter((w) => w.box >= 3).length;
  const feedback = testAttempts.filter((a) => a.feedback);
  const shown = sp.skill ? testAttempts.filter((a) => (a.skill ?? "GENERAL") === sp.skill) : testAttempts;
  const skills = [...new Set(testAttempts.map((a) => a.skill ?? "GENERAL"))];

  return (
    <div className="space-y-5">
      <div><h1 className="h1">Kết quả và nhận xét</h1><p className="muted">Tổng hợp những gì bạn đã học: từ vựng, ngữ pháp và các đề đã luyện. Bấm vào từng bài để xem lại chi tiết.</p></div>
      <div className="fx-rise grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard dark label="Từ đã thuộc" value={learnedAll} sub={`${wp.length} từ đã học · ${vocab.filter((v) => v.need && v.doneModes === v.need).length} bộ hoàn thành`} />
        <StatCard label="Ngữ pháp đã học" value={grammar.length} sub={`${grammar.filter((g) => g.best >= 0.8).length} bài đã vững (từ 80%)`} />
        <StatCard label="Đề đã luyện" value={new Set(testAttempts.map((a) => a.testId)).size} sub={`${testAttempts.length} lượt làm`} />
        <StatCard label="Nhận xét của giáo viên" value={feedback.length} sub={`${testAttempts.filter((a) => a.status === "SUBMITTED").length} bài đang chờ chấm`} />
      </div>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(TABS) as (keyof typeof TABS)[]).map((k) => { const [label, Icon] = TABS[k]; return <Chip key={k} href={`/results?tab=${k}`} active={tab === k}><span className="inline-flex items-center gap-1.5"><Icon size={14} />{label}</span></Chip>; })}
      </div>

      {tab === "tests" && (
        <>
          {feedback.length > 0 && (
            <div className="card">
              <h2 className="h2 mb-2 flex items-center gap-2"><MessageSquareText size={18} />Nhận xét gần đây</h2>
              <ul className="space-y-2">{feedback.slice(0, 3).map((a) => <li key={a.id} className="rounded-xl bg-cloud p-3 text-sm"><Link href={`/results/${a.id}`} className="link">{a.test?.title}</Link> <span className="text-xs text-denim">· {fmt(a.createdAt)}</span><p className="mt-1 line-clamp-3 whitespace-pre-line">{a.feedback}</p></li>)}</ul>
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2"><Chip href="/results?tab=tests" active={!sp.skill}>Tất cả</Chip>{skills.map((s) => <Chip key={s} href={`/results?tab=tests&skill=${s}`} active={sp.skill === s}>{SKILL_LABEL[s]}</Chip>)}</div>
          <div className="card overflow-x-auto">
            <table className="table">
              <thead><tr><th>Ngày</th><th>Bài</th><th>Loại</th><th>Đúng</th><th>Band / Điểm</th><th>Trạng thái</th></tr></thead>
              <tbody>
                {shown.map((a) => (
                  <tr key={a.id}>
                    <td className="whitespace-nowrap">{fmt(a.createdAt)}</td>
                    <td><Link href={`/results/${a.id}`} className="link">{a.test?.title ?? "Bài đã xóa"}</Link> {a.mode === "exam" && <span className="badge ml-1">Exam</span>}</td>
                    <td>{SKILL_LABEL[a.skill ?? "GENERAL"]}</td>
                    <td>{a.total ? `${a.score}/${a.total}` : "–"}</td>
                    <td className="font-semibold">{a.band != null ? fmtBand(a.band) : a.grade != null ? `${a.grade}/10` : "–"}</td>
                    <td>{a.status === "SUBMITTED" ? <span className="badge bg-warn/20">Chờ chấm</span> : <span className="badge bg-ok/15 text-ok">{a.feedback ? "Có nhận xét" : "Đã chấm"}</span>}</td>
                  </tr>
                ))}
                {shown.length === 0 && <tr><td colSpan={6} className="muted">Chưa làm đề nào. <Link href="/practice" className="link">Vào luyện tập</Link></td></tr>}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "vocab" && (
        <div className="fx-rise grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {vocab.map((v) => (
            <Link key={v.id} href={`/vocab/${v.id}`} className="card card-hover">
              <div className="flex flex-wrap gap-1"><span className="badge">{v.topic}</span><span className="badge bg-ocean/40">{v.level}</span>{v.need > 0 && v.doneModes === v.need && <span className="badge bg-ok/15 text-ok">🏆 Hoàn thành</span>}</div>
              <h3 className="mt-2 font-bold">{v.title}</h3>
              <p className="mt-1 text-sm">Đã thuộc <b>{v.learned}/{v.total}</b> từ · đã học {v.studied}</p>
              <div className="mt-1 h-2 rounded-full bg-cloud"><div className="h-2 rounded-full bg-ocean" style={{ width: `${v.total ? (v.learned / v.total) * 100 : 0}%` }} /></div>
              <p className="mt-2 text-xs text-denim">Luyện và trò chơi: {v.doneModes}/{v.need} dạng</p>
            </Link>
          ))}
          {vocab.length === 0 && <p className="muted">Chưa học bộ từ nào. <Link href="/vocab" className="link">Vào học từ vựng</Link></p>}
        </div>
      )}

      {tab === "grammar" && (
        <div className="card overflow-x-auto">
          <table className="table">
            <thead><tr><th>Bài ngữ pháp</th><th>Chủ điểm</th><th>Điểm cao nhất</th><th>Số lần làm</th><th>Lần gần nhất</th><th></th></tr></thead>
            <tbody>
              {grammar.map((g) => (
                <tr key={g.id}>
                  <td><Link href={`/grammar/${g.id}`} className="link">{g.title}</Link></td>
                  <td>{g.topic}</td>
                  <td><span className={`badge ${g.best >= 0.8 ? "bg-ok/15 text-ok" : "bg-warn/20"}`}>{Math.round(g.best * 100)}%{g.best >= 0.8 ? " · vững" : ""}</span></td>
                  <td>{g.n}</td>
                  <td className="whitespace-nowrap">{fmt(g.last)}</td>
                  <td><Link href={`/results/${g.lastId}`} className="link">Xem lại bài</Link></td>
                </tr>
              ))}
              {grammar.length === 0 && <tr><td colSpan={6} className="muted">Chưa làm bài ngữ pháp nào. <Link href="/grammar" className="link">Vào học ngữ pháp</Link></td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
