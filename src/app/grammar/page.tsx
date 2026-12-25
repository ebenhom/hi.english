import { isScored } from "@/lib/questions";
import Link from "next/link";
import { Shuffle } from "lucide-react";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/session";
import { visibleWhere, VISIBILITY_SHORT } from "@/lib/access";
import Chip from "@/components/Chip";

export const dynamic = "force-dynamic";
const lv = (x: string) => x.replace(/\s*\([^)]*\)\s*$/, "").trim() || x; // bỏ phần band trong ngoặc

export default async function GrammarPage({ searchParams }: { searchParams: Promise<{ topic?: string; level?: string }> }) {
  const u = await getSessionUser();
  const sp = await searchParams;
  const vis = visibleWhere(u);
  const [all, mixes, attempts] = await Promise.all([
    prisma.grammarLesson.findMany({ where: { published: true, ...vis }, orderBy: [{ order: "asc" }, { createdAt: "asc" }] }),
    prisma.test.findMany({ where: { published: true, ...vis, OR: [{ grammarIds: { isEmpty: false } }, { tags: { has: "Ngữ pháp" } }] }, orderBy: { createdAt: "desc" }, select: { id: true, title: true, questions: true, grammarIds: true } }),
    prisma.attempt.findMany({ where: { userId: u?.id ?? "-", grammarLessonId: { not: null } }, select: { grammarLessonId: true, score: true, total: true } }),
  ]);
  const best: Record<string, number> = {};
  for (const a of attempts) if (a.total) best[a.grammarLessonId!] = Math.max(best[a.grammarLessonId!] ?? 0, a.score! / a.total);
  const topics = [...new Set(all.map((l) => l.topic))].sort();
  const allLevels = [...new Set(all.map((l) => lv(l.level)))];
  const lessons = all.filter((l) => (!sp.topic || l.topic === sp.topic) && (!sp.level || lv(l.level) === sp.level));
  const levels = allLevels.filter((x) => lessons.some((l) => lv(l.level) === x));
  const ids = new Set(lessons.map((l) => l.id));
  const shownMixes = sp.topic || sp.level ? mixes.filter((t) => t.grammarIds.some((g) => ids.has(g))) : mixes;
  const href = (k: "topic" | "level", v?: string) => {
    const p = new URLSearchParams(Object.entries(sp).filter(([, x]) => x) as [string, string][]);
    if (v) p.set(k, v); else p.delete(k);
    return `/grammar?${p}`;
  };
  return (
    <div className="space-y-6">
      <div><h1 className="h1">Ngữ pháp</h1><p className="muted">Nắm chắc các chủ điểm ngữ pháp quan trọng qua lý thuyết ngắn gọn, ví dụ dễ hiểu và bài tập luyện ngay sau mỗi bài.</p></div>
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2"><span className="w-16 text-sm font-semibold">Chủ điểm</span><Chip href={href("topic")} active={!sp.topic}>Tất cả</Chip>{topics.map((t) => <Chip key={t} href={href("topic", t)} active={sp.topic === t}>{t}</Chip>)}</div>
        <div className="flex flex-wrap items-center gap-2"><span className="w-16 text-sm font-semibold">Level</span><Chip href={href("level")} active={!sp.level}>Tất cả</Chip>{allLevels.map((t) => <Chip key={t} href={href("level", t)} active={sp.level === t}>{t}</Chip>)}</div>
      </div>
      {levels.map((level) => (
        <section key={level}>
          <h2 className="h2 mb-3">{level}</h2>
          <div className="fx-rise grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {lessons.filter((l) => lv(l.level) === level).map((l) => {
              const b = best[l.id];
              return (
                <Link key={l.id} href={`/grammar/${l.id}`} className="card card-hover">
                  <div className="flex justify-between"><span className="flex gap-1"><span className="badge">{l.topic}</span>{l.visibility !== "PUBLIC" && <span className="badge bg-warn/20">{VISIBILITY_SHORT[l.visibility]}</span>}</span>{b != null && <span className={`badge ${b >= 0.8 ? "bg-ok/15 text-ok" : "bg-warn/20"}`}>{b >= 0.8 ? "✓ Đã vững" : `${Math.round(b * 100)}%`}</span>}</div>
                  <h3 className="h2 mt-2">{l.title}</h3>
                  <p className="mt-1 text-xs text-denim">{(l.exercises as any[]).filter(isScored).length} câu bài tập</p>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
      {shownMixes.length > 0 && (
        <section>
          <h2 className="h2 mb-3 flex items-center gap-2"><Shuffle size={18} />Bài tập tổng hợp</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {shownMixes.map((t) => (
              <Link key={t.id} href={`/practice/${t.id}`} className="card card-hover">
                <span className="badge bg-ocean/40">Trộn {t.grammarIds.length || "nhiều"} chủ điểm</span>
                <h3 className="h2 mt-2">{t.title}</h3>
                <p className="mt-1 text-xs text-denim">{(t.questions as any[]).filter(isScored).length} câu</p>
              </Link>
            ))}
          </div>
        </section>
      )}
      {lessons.length === 0 && <p className="muted">Chưa có bài ngữ pháp phù hợp.</p>}
    </div>
  );
}
