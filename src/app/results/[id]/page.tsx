import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import AttemptView from "@/components/AttemptView";

export const dynamic = "force-dynamic";

export default async function ResultDetail({ params }: { params: Promise<{ id: string }> }) {
  const u = await requireUser();
  const { id } = await params;
  const a = await prisma.attempt.findUnique({ where: { id }, include: { test: true, grammarLesson: true, gradedBy: { select: { name: true, email: true } } } });
  if (!a || (a.userId !== u.id && u.role !== "ADMIN")) notFound();
  return (
    <div className="space-y-4">
      <Link href="/results" className="link text-sm">← Kết quả</Link>
      <AttemptView a={a} />
    </div>
  );
}
