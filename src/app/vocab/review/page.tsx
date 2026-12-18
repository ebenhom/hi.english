import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import VocabStudy from "@/components/VocabStudy";

export const dynamic = "force-dynamic";

export default async function ReviewPage() {
  const u = await requireUser();
  const due = await prisma.wordProgress.findMany({ where: { userId: u.id, dueAt: { lte: new Date() } }, include: { word: true }, orderBy: { dueAt: "asc" }, take: 40 });
  return (
    <div className="space-y-4">
      <Link href="/vocab" className="link text-sm">← Từ vựng</Link>
      <div><h1 className="h1">Ôn tập lặp ngắt quãng</h1><p className="muted">Hệ thống tự xếp lịch: trả lời đúng thì từ được dời lịch ôn xa hơn (1 → 3 → 7 → 14 → 30 ngày), sai thì ôn lại sớm.</p></div>
      {due.length === 0 ? (
        <div className="card text-center"><p className="text-lg font-semibold">Không còn từ nào cần ôn hôm nay!</p><Link href="/vocab" className="btn mt-4">Học bộ từ mới</Link></div>
      ) : (
        <VocabStudy words={due.map((d) => d.word)} boxes={Object.fromEntries(due.map((d) => [d.wordId, d.box]))} />
      )}
    </div>
  );
}
