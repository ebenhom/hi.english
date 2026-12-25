import Link from "next/link";
import { requiredModes, type ModesDone } from "@/lib/vocab-modes";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/session";
import { visibleWhere, canSee, VISIBILITY_SHORT } from "@/lib/access";

export const dynamic = "force-dynamic";

export default async function VocabPage({ searchParams }: { searchParams: Promise<{ topic?: string; level?: string }> }) {
  const u = await getSessionUser();
  const uid = u?.id ?? "-";
  const vis = visibleWhere(u);
  const sp = await searchParams;
  const sets = await prisma.vocabSet.findMany({
    where: { published: true, ...vis, ...(sp.topic ? { topic: sp.topic } : {}), ...(sp.level ? { level: sp.level } : {}) },
    orderBy: [{ topic: "asc" }, { level: "asc" }],
    include: { _count: { select: { words: true } } },
  });
  const all = await prisma.vocabSet.findMany({ where: { published: true, ...vis }, select: { topic: true, level: true } });
  const topics = [...new Set(all.map((s) => s.topic))].sort();
  const levels = [...new Set(all.map((s) => s.level))].sort();
  const progress = await prisma.wordProgress.groupBy({ by: ["wordId"], where: { userId: uid, box: { gte: 3 } } });
  const learnedIds = new Set(progress.map((p) => p.wordId));
  const words = await prisma.word.findMany({ where: { setId: { in: sets.map((s) => s.id) } }, select: { id: true, setId: true, word: true, example: true } });
  const modeRows = await prisma.progress.findMany({ where: { userId: uid, key: { startsWith: "vmodes:" } }, select: { key: true, data: true } });
  const doneBySet = Object.fromEntries(modeRows.map((r) => [r.key.slice(7), r.data as ModesDone]));
  const completed = (setId: string) => { const need = requiredModes(words.filter((w) => w.setId === setId)); const d = doneBySet[setId] ?? {}; return need.length > 0 && need.every((m) => d[m]); };
  const learnedBySet: Record<string, number> = {};
  for (const w of words) if (learnedIds.has(w.id)) learnedBySet[w.setId] = (learnedBySet[w.setId] ?? 0) + 1;
  const due = await prisma.wordProgress.count({ where: { userId: uid, dueAt: { lte: new Date() } } });

  const chip = (k: "topic" | "level", v?: string) => {
    const params = new URLSearchParams({ ...(sp.topic ? { topic: sp.topic } : {}), ...(sp.level ? { level: sp.level } : {}) });
    if (v) params.set(k, v); else params.delete(k);
    const active = (sp[k] ?? undefined) === v;
    return <Link key={k + (v ?? "all")} href={`/vocab?${params}`} scroll={false} className={`chip ${active ? "chip-on" : ""}`}>{v ?? "Tất cả"}</Link>;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="h1">Từ vựng</h1><p className="muted">Học theo chủ đề và level. Ôn lại mỗi ngày để nhớ lâu.</p></div>
        {u && <div className="flex gap-2">
          <Link href="/vocab/review" className="btn">Ôn tập hôm nay ({due})</Link>
          <Link href="/vocab/my" className="btn-secondary">Sổ từ của tôi</Link>
        </div>}
      </div>
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2"><span className="w-16 text-sm font-semibold">Chủ đề</span>{chip("topic")}{topics.map((t) => chip("topic", t))}</div>
        <div className="flex flex-wrap items-center gap-2"><span className="w-16 text-sm font-semibold">Level</span>{chip("level")}{levels.map((t) => chip("level", t))}</div>
      </div>
      <div className="fx-rise grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sets.map((s) => {
          const learned = learnedBySet[s.id] ?? 0;
          const pct = s._count.words ? Math.round((learned / s._count.words) * 100) : 0;
          return (
            <Link key={s.id} href={`/vocab/${s.id}`} className="card card-hover">
              <div className="flex flex-wrap gap-2"><span className="badge">{s.topic}</span><span className="badge bg-ocean/40">{s.level}</span>{completed(s.id) && <span className="badge bg-ok/15 text-ok">🏆 Hoàn thành</span>}{s.exam !== "GENERAL" && <span className="badge bg-midnight text-white">{s.exam}</span>}{s.visibility !== "PUBLIC" && <span className="badge bg-warn/20">{VISIBILITY_SHORT[s.visibility]}</span>}</div>
              <h3 className="h2 mt-2">{s.title}</h3>
              {s.description && <p className="mt-1 line-clamp-2 text-sm text-denim">{s.description}</p>}
              <div className="mt-3 flex justify-between text-xs text-denim"><span>{s._count.words} từ</span><span>Đã thuộc {learned} ({pct}%)</span></div>
              <div className="mt-1 h-2 rounded-full bg-cloud"><div className="h-2 rounded-full bg-ocean" style={{ width: `${pct}%` }} /></div>
            </Link>
          );
        })}
        {sets.length === 0 && <p className="muted">Chưa có bộ từ nào. Giáo viên có thể thêm trong trang Quản trị.</p>}
      </div>
    </div>
  );
}
