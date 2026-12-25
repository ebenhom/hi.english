import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/session";
import { visibleWhere, canSee } from "@/lib/access";
import VocabStudy from "@/components/VocabStudy";
import { loadProgress } from "@/lib/progress-server";
import StudentsOnly from "@/components/StudentsOnly";
import { modesKey, type ModesDone } from "@/lib/vocab-modes";

export const dynamic = "force-dynamic";

export default async function VocabSetPage({ params }: { params: Promise<{ id: string }> }) {
  const u = await getSessionUser();
  const { id } = await params;
  const set = await prisma.vocabSet.findUnique({ where: { id }, include: { words: { orderBy: { order: "asc" } } } });
  if (!set || (!set.published && u?.role !== "ADMIN")) notFound();
  if (!canSee(set, u)) return <StudentsOnly />;
  const progress = await prisma.wordProgress.findMany({ where: { userId: u?.id ?? "-", wordId: { in: set.words.map((w) => w.id) } } });
  const boxes = Object.fromEntries(progress.map((p) => [p.wordId, p.box]));
  return (
    <div className="space-y-4">
      <Link href="/vocab" className="link text-sm">← Tất cả bộ từ</Link>
      <div><h1 className="h1">{set.title}</h1><p className="muted">{set.topic} · {set.level} · {set.words.length} từ</p></div>
      {!u && <p className="rounded-xl bg-white p-3 text-sm text-denim ring-1 ring-powder"><Link className="link" href="/login">Đăng nhập</Link> để lưu tiến độ thuộc từ và ôn tập lại.</p>}
      <VocabStudy words={set.words} boxes={boxes} setId={set.id} loggedIn={!!u} saved={await loadProgress(u?.id, `vocab:${set.id}`)} modesDone={((await loadProgress(u?.id, modesKey(set.id)))?.data ?? {}) as ModesDone} />
    </div>
  );
}
