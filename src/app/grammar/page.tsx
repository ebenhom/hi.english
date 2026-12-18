import { isScored } from "@/lib/questions";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/session";
import { visibleWhere, canSee, VISIBILITY_SHORT } from "@/lib/access";

export const dynamic = "force-dynamic";

export default async function GrammarPage() {
  const u = await getSessionUser();
  const lessons = await prisma.grammarLesson.findMany({ where: { published: true, ...visibleWhere(u) }, orderBy: [{ order: "asc" }, { createdAt: "asc" }] });
  const attempts = await prisma.attempt.findMany({ where: { userId: u?.id ?? "-", grammarLessonId: { not: null } }, select: { grammarLessonId: true, score: true, total: true } });
  const best: Record<string, number> = {};
  for (const a of attempts) if (a.total) best[a.grammarLessonId!] = Math.max(best[a.grammarLessonId!] ?? 0, a.score! / a.total);
  const lv = (x: string) => x.replace(/\s*\([^)]*\)\s*$/, "").trim() || x; // bỏ phần band trong ngoặc
  const levels = [...new Set(lessons.map((l) => lv(l.level)))];
  return (
    <div className="space-y-6">
      <div><h1 className="h1">Ngữ pháp</h1><p className="muted">Nắm chắc các chủ điểm ngữ pháp quan trọng qua lý thuyết ngắn gọn, ví dụ dễ hiểu và bài tập luyện ngay sau mỗi bài.</p></div>
      {levels.map((level) => (
        <section key={level}>
          <h2 className="h2 mb-3">{level}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {lessons.filter((l) => lv(l.level) === level).map((l) => {
              const b = best[l.id];
              return (
                <Link key={l.id} href={`/grammar/${l.id}`} className="card transition hover:-translate-y-0.5 hover:shadow-md">
                  <div className="flex justify-between"><span className="flex gap-1"><span className="badge">{l.topic}</span>{l.visibility !== "PUBLIC" && <span className="badge bg-warn/20">{VISIBILITY_SHORT[l.visibility]}</span>}</span>{b != null && <span className={`badge ${b >= 0.8 ? "bg-ok/15 text-ok" : "bg-warn/20"}`}>{b >= 0.8 ? "✓ Đã vững" : `${Math.round(b * 100)}%`}</span>}</div>
                  <h3 className="h2 mt-2">{l.title}</h3>
                  <p className="mt-1 text-xs text-denim">{(l.exercises as any[]).filter(isScored).length} câu bài tập</p>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
      {lessons.length === 0 && <p className="muted">Chưa có bài ngữ pháp.</p>}
    </div>
  );
}
