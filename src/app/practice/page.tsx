import Link from "next/link";
import { BookOpenText, Headphones, PenLine, Mic, Hourglass, Layers, Shapes } from "lucide-react";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/session";
import { visibleWhere, canSee, VISIBILITY_SHORT } from "@/lib/access";
import { SKILL_LABEL } from "@/lib/stats";
import { fmtBand } from "@/lib/band";
import { EXAMS, examLabel } from "@/lib/exams";

export const dynamic = "force-dynamic";
const ICON = { READING: BookOpenText, LISTENING: Headphones, WRITING: PenLine, SPEAKING: Mic, GENERAL: Shapes } as const;

export default async function PracticePage({ searchParams }: { searchParams: Promise<{ skill?: string; kind?: string; exam?: string; tag?: string }> }) {
  const u = await getSessionUser();
  const vis = visibleWhere(u);
  const sp = await searchParams;
  const tests = await prisma.test.findMany({
    where: { published: true, setId: null, ...vis, ...(sp.skill ? { skill: sp.skill as any } : {}), ...(sp.kind ? { kind: sp.kind as any } : {}), ...(sp.exam ? { exam: sp.exam } : {}), ...(sp.tag ? { tags: { has: sp.tag } } : {}) },
    orderBy: [{ exam: "asc" }, { skill: "asc" }, { createdAt: "desc" }],
  });
  const attempts = await prisma.attempt.findMany({ where: { userId: u?.id ?? "-", testId: { in: tests.map((t) => t.id) } }, orderBy: { createdAt: "desc" }, select: { testId: true, band: true, grade: true, status: true } });
  const last: Record<string, { band: number | null; grade: number | null; status: string }> = {};
  for (const a of attempts) if (!last[a.testId!]) last[a.testId!] = a;
  const sets = await prisma.testSet.findMany({
    where: { published: true, ...vis, ...(sp.exam ? { exam: sp.exam } : {}), ...(sp.kind ? { kind: sp.kind as any } : {}) },
    orderBy: { createdAt: "desc" }, include: { tests: { where: { published: true }, select: { skill: true }, orderBy: { setOrder: "asc" } } },
  });
  const used = new Set((await prisma.test.findMany({ where: { published: true, ...vis }, distinct: ["exam"], select: { exam: true } })).map((e) => e.exam));
  const exams = EXAMS.filter((e) => used.has(e.key));
  const tags = [...new Set((await prisma.test.findMany({ where: { published: true, setId: null, ...vis, tags: { isEmpty: false } }, select: { tags: true } })).flatMap((t) => t.tags))].sort((a, b) => a.localeCompare(b, "vi"));

  const link = (k: string, v: string | undefined, label: string) => {
    const p = new URLSearchParams(Object.entries(sp).filter(([, x]) => x) as [string, string][]);
    if (v) p.set(k, v); else p.delete(k);
    const active = (sp as any)[k] === v;
    return <Link key={k + v} href={`/practice?${p}`} scroll={false} className={`chip ${active ? "chip-on" : ""}`}>{label}</Link>;
  };

  return (
    <div className="space-y-6">
      <div><h1 className="h1">Luyện tập</h1><p className="muted">Bài luyện 4 kỹ năng, bài tập (từ vựng, ngữ pháp, đề tổng hợp) và đề luyện thi chứng chỉ (IELTS...).</p></div>
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2"><span className="w-20 text-sm font-semibold">Loại đề</span>{link("exam", undefined, "Tất cả")}{exams.map((e) => link("exam", e.key, e.label))}</div>
        <div className="flex flex-wrap items-center gap-2"><span className="w-20 text-sm font-semibold">Kỹ năng</span>{link("skill", undefined, "Tất cả")}{["READING", "LISTENING", "WRITING", "SPEAKING", "GENERAL"].map((s) => link("skill", s, SKILL_LABEL[s]))}</div>
        {tags.length > 0 && <div className="flex flex-wrap items-center gap-2"><span className="w-20 text-sm font-semibold">Nhãn</span>{link("tag", undefined, "Tất cả")}{tags.map((t) => link("tag", t, t))}</div>}
        <div className="flex flex-wrap items-center gap-2"><span className="w-20 text-sm font-semibold">Dạng</span>{link("kind", undefined, "Tất cả")}{link("kind", "PRACTICE", "Bài luyện")}{link("kind", "MOCK", "Đề thi thử")}</div>
      </div>
      {sets.length > 0 && !sp.skill && !sp.tag && (
        <section>
          <h2 className="h2 mb-3 flex items-center gap-2"><Layers size={18} />Bộ đề nhiều kỹ năng</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {sets.map((s) => (
              <Link key={s.id} href={`/practice/set/${s.id}`} className="card bg-midnight text-white ring-midnight transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="flex flex-wrap gap-1"><span className="badge bg-ocean text-midnight">{examLabel(s.exam)}</span>{s.visibility !== "PUBLIC" && <span className="badge bg-warn/80 text-midnight">{VISIBILITY_SHORT[s.visibility]}</span>}</div>
                <h3 className="mt-2 text-lg font-bold">{s.title}</h3>
                <p className="mt-1 text-xs text-powder">{s.tests.map((t) => SKILL_LABEL[t.skill]).join(" · ") || "Chưa có bài"}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
      <div className="fx-rise grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tests.map((t) => {
          const Icon = ICON[t.skill];
          const l = last[t.id];
          return (
            <Link key={t.id} href={`/practice/${t.id}`} className="card card-hover">
              <div className="flex items-center justify-between gap-2">
                <span className="badge inline-flex items-center gap-1"><Icon size={13} />{SKILL_LABEL[t.skill]}</span>
                <span className={`badge ${t.exam === "GENERAL" ? "bg-ocean/40" : "bg-midnight text-white"}`}>{examLabel(t.exam)}{t.kind === "MOCK" ? " · Đề thi thử" : ""}</span>
              </div>
              <h3 className="h2 mt-2">{t.title}</h3>
              {(t.isPlacement || t.visibility !== "PUBLIC") && <div className="mt-1 flex gap-1">{t.isPlacement && <span className="badge bg-ok/15 text-ok">Kiểm tra đầu vào</span>}{t.visibility !== "PUBLIC" && <span className="badge bg-warn/20">{VISIBILITY_SHORT[t.visibility]}</span>}</div>}
              {t.tags.length > 0 && <div className="mt-1 flex flex-wrap gap-1">{t.tags.map((x) => <span key={x} className="badge bg-cloud text-denim">#{x}</span>)}</div>}
              <p className="mt-1 text-xs text-denim">{t.questionType ?? ""}{t.timeLimit ? ` · ${t.timeLimit} phút` : ""}</p>
              {l && (
                <p className="mt-2 flex items-center gap-1 text-xs font-semibold">
                  {l.status === "SUBMITTED" ? <><Hourglass size={12} />Đang chờ chấm</> : `Lần gần nhất: ${l.band != null ? `band ${fmtBand(l.band)}` : l.grade != null ? `${l.grade}/10` : "đã làm"}`}
                </p>
              )}
            </Link>
          );
        })}
        {tests.length === 0 && <p className="muted">Chưa có bài phù hợp.</p>}
      </div>
    </div>
  );
}
