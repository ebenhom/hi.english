import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpenText, Headphones, PenLine, Mic, Hourglass, CheckCircle2, Circle, Shapes } from "lucide-react";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/session";
import { canSee } from "@/lib/access";
import { SKILL_LABEL } from "@/lib/stats";
import { fmtBand, roundIelts, avg } from "@/lib/band";
import { examLabel, usesBand } from "@/lib/exams";
import { getSections } from "@/lib/sections";
import StudentsOnly from "@/components/StudentsOnly";

export const dynamic = "force-dynamic";
const ICON = { READING: BookOpenText, LISTENING: Headphones, WRITING: PenLine, SPEAKING: Mic, GENERAL: Shapes } as const;

export default async function SetPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const u = await getSessionUser();
  const set = await prisma.testSet.findUnique({ where: { id }, include: { tests: { where: { published: true }, orderBy: [{ setOrder: "asc" }, { createdAt: "asc" }] } } });
  if (!set || (!set.published && u?.role !== "ADMIN")) notFound();
  if (!canSee(set, u)) return <StudentsOnly />;
  const attempts = u ? await prisma.attempt.findMany({ where: { userId: u.id, testId: { in: set.tests.map((t) => t.id) } }, orderBy: { createdAt: "desc" } }) : [];
  const last = (testId: string) => attempts.find((a) => a.testId === testId);
  const band = usesBand(set.exam);
  const scores = set.tests.map((t) => { const a = last(t.id); return band ? a?.band : a?.grade; });
  const allScored = set.tests.length > 0 && scores.every((x) => x != null);
  const overall = allScored ? (band ? roundIelts(avg(scores as number[])!) : Math.round(avg(scores as number[])! * 10) / 10) : null;
  const doneCount = set.tests.filter((t) => last(t.id)).length;
  return (
    <div className="space-y-5">
      <Link href="/practice" className="link text-sm">← Luyện tập</Link>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex gap-2"><span className="badge bg-midnight text-white">{examLabel(set.exam)}</span><span className="badge">Bộ đề {set.tests.length} kỹ năng</span></div>
          <h1 className="h1 mt-2">{set.title}</h1>
          {set.description && <p className="muted">{set.description}</p>}
        </div>
        <div className="rounded-2xl bg-midnight px-6 py-3 text-center text-white">
          <div className="text-xs text-ocean">{band ? (set.tests.length === 4 ? "Band overall" : "Band trung bình") : "Điểm trung bình"}</div>
          <div className="text-3xl font-bold">{overall != null ? (band ? fmtBand(overall) : `${overall}/10`) : "–"}</div>
          <div className="text-xs text-powder">{u ? `Đã làm ${doneCount}/${set.tests.length} kỹ năng` : "Đăng nhập để lưu kết quả"}</div>
        </div>
      </div>
      <p className="text-sm text-denim">Làm lần lượt từng kỹ năng. Listening và Reading được chấm ngay, có đáp án và giải thích ở cuối. Writing và Speaking chờ giáo viên chấm. Khi đủ điểm các kỹ năng, điểm tổng hiện ở trên.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {set.tests.map((t, i) => {
          const Icon = ICON[t.skill];
          const a = last(t.id);
          return (
            <Link key={t.id} href={`/practice/${t.id}`} className="card flex items-start gap-3 transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="rounded-xl bg-powder p-3"><Icon size={22} className="text-midnight" /></div>
              <div className="flex-1">
                <div className="text-xs font-semibold text-denim">Phần {i + 1} · {SKILL_LABEL[t.skill]}</div>
                <h3 className="h2">{t.title}</h3>
                <p className="text-xs text-denim">{getSections(t).length} part{t.timeLimit ? ` · ${t.timeLimit} phút` : ""}</p>
                {a && (
                  <p className="mt-1 flex items-center gap-1 text-sm font-semibold">
                    {a.status === "SUBMITTED" ? <><Hourglass size={14} />Đang chờ chấm</> : <>Kết quả: {a.band != null ? `band ${fmtBand(a.band)}` : a.grade != null ? `${a.grade}/10` : "đã làm"}</>}
                  </p>
                )}
              </div>
              {a ? <CheckCircle2 className="text-ok" size={20} /> : <Circle className="text-powder" size={20} />}
            </Link>
          );
        })}
        {set.tests.length === 0 && <p className="muted">Bộ đề chưa có bài.</p>}
      </div>
    </div>
  );
}
