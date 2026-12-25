import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { getAssignmentsFor } from "@/lib/stats";
import { getExamInfo, fmtDate } from "@/lib/goals";
import ExamBanner from "@/components/ExamBanner";
import TaskList from "@/components/TaskList";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";

export const dynamic = "force-dynamic";

const DAY = 86400000;
const vnDayKey = (d: Date) => new Date(d.getTime() + 7 * 3600 * 1000).toISOString().slice(0, 10);

export default async function Roadmap({ searchParams }: { searchParams: Promise<{ show?: string; m?: string; d?: string }> }) {
  const u = await requireUser();
  const sp = await searchParams;
  const me = await prisma.user.findUnique({ where: { id: u.id }, select: { id: true, roadmapStart: true, examDate: true } });
  const [tasks, info] = await Promise.all([getAssignmentsFor(u.id), me ? getExamInfo(me) : null]);
  const done = tasks.filter((t) => t.done).length;
  const showAll = sp.show === "all";
  const list = showAll ? tasks : tasks.filter((t) => !t.done || (t.dueAt && t.dueAt > new Date(Date.now() - 7 * DAY)));

  // ---- Lịch theo tháng: ngày đã học, bài đã làm, task của ngày ----
  const today = vnDayKey(new Date());
  const month = /^\d{4}-\d{2}$/.test(sp.m ?? "") ? sp.m! : (sp.d ?? today).slice(0, 7);
  const selected = /^\d{4}-\d{2}-\d{2}$/.test(sp.d ?? "") ? sp.d! : month === today.slice(0, 7) ? today : `${month}-01`;
  const [yy, mm] = month.split("-").map(Number);
  const mStart = new Date(Date.UTC(yy, mm - 1, 1) - 7 * 3600 * 1000);
  const mEnd = new Date(Date.UTC(yy, mm, 1) - 7 * 3600 * 1000);
  const [days, monthAttempts, reviews] = await Promise.all([
    prisma.activityDay.findMany({ where: { userId: u.id, day: { startsWith: month } }, select: { day: true } }),
    prisma.attempt.findMany({ where: { userId: u.id, createdAt: { gte: mStart, lt: mEnd } }, orderBy: { createdAt: "asc" }, select: { id: true, createdAt: true, score: true, total: true, band: true, grade: true, status: true, test: { select: { title: true } }, grammarLesson: { select: { title: true } } } }),
    prisma.wordProgress.findMany({ where: { userId: u.id, updatedAt: { gte: mStart, lt: mEnd } }, select: { updatedAt: true } }),
  ]);
  const studied = new Set(days.map((d) => d.day));
  const taskDay = (t: (typeof tasks)[number]) => { const d = t.startAt ?? t.dueAt; return d ? vnDayKey(d) : null; };
  const doneDay = (t: (typeof tasks)[number]) => (t.submission?.doneAt ? vnDayKey(t.submission.doneAt) : null);
  const cell = (day: string) => {
    const ts = tasks.filter((t) => taskDay(t) === day);
    return {
      studied: studied.has(day),
      done: ts.filter((t) => t.done).length,
      todo: ts.filter((t) => !t.done).length,
      late: ts.some((t) => !t.done && t.dueAt && t.dueAt < new Date()),
      attempts: monthAttempts.filter((a) => vnDayKey(a.createdAt) === day).length,
    };
  };
  const firstDow = (new Date(Date.UTC(yy, mm - 1, 1)).getUTCDay() + 6) % 7; // thứ Hai = 0
  const nDays = new Date(Date.UTC(yy, mm, 0)).getUTCDate();
  const cells: (string | null)[] = [...Array(firstDow).fill(null), ...Array.from({ length: nDays }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`)];
  const shift = (k: number) => { const d = new Date(Date.UTC(yy, mm - 1 + k, 1)); return d.toISOString().slice(0, 7); };
  const selTasks = tasks.filter((t) => taskDay(t) === selected || doneDay(t) === selected);
  const selAttempts = monthAttempts.filter((a) => vnDayKey(a.createdAt) === selected);
  const selReviews = reviews.filter((r) => vnDayKey(r.updatedAt) === selected).length;
  const studiedThisMonth = cells.filter((c) => c && studied.has(c)).length;
  const fmtDay = (d: string) => { const [y, m2, dd] = d.split("-"); return `${Number(dd)}/${Number(m2)}/${y}`; };

  // nhóm theo tuần (tính từ ngày bắt đầu, hoặc theo ngày bắt đầu/hạn của task)
  const start = me?.roadmapStart ?? tasks.find((t) => t.startAt || t.dueAt)?.startAt ?? null;
  const groups = new Map<string, typeof tasks>();
  for (const t of list) {
    const d = t.startAt ?? t.dueAt;
    let key = "Không có ngày";
    if (d && start) {
      const w = Math.floor((d.getTime() - start.getTime()) / (7 * DAY)) + 1;
      key = w < 1 ? "Trước ngày bắt đầu" : `Tuần ${w}`;
    } else if (d) key = `Ngày ${vnDayKey(d)}`;
    groups.set(key, [...(groups.get(key) ?? []), t]);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="h1">Lộ trình của bạn</h1>
          <p className="muted">Lộ trình là các task giáo viên giao. Task tự đánh dấu xong khi bạn làm xong: bài luyện và ngữ pháp khi nộp bài, bộ từ khi làm hết các dạng Luyện và Trò chơi của bộ, việc khác khi bạn bấm "Nộp bài" (ghi chú, file hoặc link).</p>
        </div>
        <Link href="/goals" className="btn-secondary">Mục tiêu và ngày thi</Link>
      </div>
      {info && <ExamBanner info={info} compact />}
      <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
        <div className="card">
          <div className="mb-3 flex items-center justify-between">
            <Link href={`/roadmap?m=${shift(-1)}`} scroll={false} className="btn-secondary btn-sm" aria-label="Tháng trước"><ChevronLeft size={16} /></Link>
            <div className="text-center"><h2 className="h2 flex items-center gap-2"><CalendarDays size={18} />Tháng {mm}/{yy}</h2><p className="text-xs text-denim">Đã học {studiedThisMonth} ngày trong tháng</p></div>
            <Link href={`/roadmap?m=${shift(1)}`} scroll={false} className="btn-secondary btn-sm" aria-label="Tháng sau"><ChevronRight size={16} /></Link>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-denim">{["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((d) => <div key={d}>{d}</div>)}</div>
          <div className="mt-1 grid grid-cols-7 gap-1">
            {cells.map((day, i) => {
              if (!day) return <div key={i} />;
              const c = cell(day);
              const isSel = day === selected, isToday = day === today;
              return (
                <Link key={day} href={`/roadmap?m=${month}&d=${day}`} scroll={false} title={fmtDay(day)}
                  className={`flex min-h-16 flex-col rounded-xl p-1 text-left text-xs transition hover:-translate-y-px ${isSel ? "bg-midnight text-white" : c.studied ? "bg-ok/15" : "bg-cloud"} ${isToday && !isSel ? "ring-2 ring-ocean" : ""}`}>
                  <span className="flex items-center justify-between font-bold">{Number(day.slice(8))}{c.studied && <span title="Đã học">🌱</span>}</span>
                  <span className="mt-auto flex flex-wrap gap-x-1 leading-4">
                    {c.done > 0 && <span className={isSel ? "" : "text-ok"} title="Task đã xong">✓{c.done}</span>}
                    {c.todo > 0 && <span className={isSel ? "" : c.late ? "text-bad" : "text-denim"} title={c.late ? "Task quá hạn" : "Task cần làm"}>○{c.todo}</span>}
                    {c.attempts > 0 && <span title="Bài đã luyện">✎{c.attempts}</span>}
                  </span>
                </Link>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-denim">🌱 ngày đã học · ✓ task đã xong · ○ task cần làm (đỏ = quá hạn) · ✎ số bài đã luyện</p>
        </div>
        <div className="card">
          <h2 className="h2">{selected === today ? "Hôm nay" : "Ngày"} {fmtDay(selected)}</h2>
          <p className="mb-3 text-xs text-denim">{studied.has(selected) ? "🌱 Có học ngày này" : "Chưa có hoạt động học"}{selReviews ? ` · ôn ${selReviews} từ` : ""}</p>
          <h3 className="mb-1 text-sm font-semibold">Task của ngày</h3>
          <TaskList tasks={selTasks} empty="Không có task nào trong ngày này." />
          <h3 className="mb-1 mt-4 text-sm font-semibold">Bài đã luyện</h3>
          {selAttempts.length === 0 ? <p className="muted">Chưa luyện bài nào.</p> : (
            <ul className="space-y-1.5">
              {selAttempts.map((a) => (
                <li key={a.id}><Link href={`/results/${a.id}`} className="flex items-center justify-between rounded-lg bg-cloud px-3 py-2 text-sm hover:bg-powder">
                  <span>{a.test?.title ?? (a.grammarLesson ? `Ngữ pháp: ${a.grammarLesson.title}` : "Bài đã xóa")}</span>
                  <span className="text-xs font-semibold">{a.status === "SUBMITTED" ? "Chờ chấm" : a.band != null ? `Band ${a.band.toFixed(1)}` : a.total ? `${a.score}/${a.total}` : a.grade != null ? `${a.grade}/10` : ""}</span>
                </Link></li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {tasks.length > 0 && (
        <div>
          <div className="mb-1 flex justify-between text-sm"><span>Đã hoàn thành {done}/{tasks.length} task{start ? ` · bắt đầu ${fmtDate(start)}` : ""}</span>
            <Link href={showAll ? "/roadmap" : "/roadmap?show=all"} className="link">{showAll ? "Ẩn task cũ đã xong" : "Xem tất cả"}</Link></div>
          <div className="h-3 rounded-full bg-white ring-1 ring-powder"><div className="h-3 rounded-full bg-ocean" style={{ width: `${(done / tasks.length) * 100}%` }} /></div>
        </div>
      )}
      {tasks.length === 0 ? (
        <div className="card text-center">
          <p className="muted">{u.role === "USER" ? "Bạn đang là người dùng thường, chưa có lộ trình riêng. Bạn vẫn dùng được toàn bộ bài luyện công khai." : "Giáo viên chưa giao task nào. Trong lúc chờ, bạn có thể tự luyện tập."}</p>
          <Link href="/practice" className="btn mt-3">Vào luyện tập</Link>
        </div>
      ) : [...groups.entries()].map(([k, ts]) => (
        <div key={k} className="card">
          <h2 className="h2 mb-2">{k} <span className="text-sm font-normal text-denim">· {ts.filter((t) => t.done).length}/{ts.length} xong</span></h2>
          <TaskList tasks={ts} />
        </div>
      ))}
    </div>
  );
}
