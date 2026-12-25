import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import AttemptView from "@/components/AttemptView";

export const dynamic = "force-dynamic";

export default async function ResultDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ wrong?: string }> }) {
  const u = await requireUser();
  const { id } = await params;
  const sp = await searchParams;
  const a = await prisma.attempt.findUnique({ where: { id }, include: { test: true, grammarLesson: true, gradedBy: { select: { name: true, email: true } }, user: { select: { id: true, name: true, email: true } } } });
  if (!a || (a.userId !== u.id && u.role !== "ADMIN")) notFound();
  const forAdmin = a.userId !== u.id;
  return (
    <div className="space-y-4">
      {forAdmin
        ? <div className="flex flex-wrap items-center gap-2 text-sm"><Link href={`/admin/students/${a.user.id}`} className="link">← Học sinh: {a.user.name || a.user.email}</Link><span className="text-denim">· bài làm của học sinh</span></div>
        : <Link href="/results" className="link text-sm">← Kết quả</Link>}
      <AttemptView a={a} forAdmin={forAdmin} onlyWrong={!!sp.wrong} wrongHref={`/results/${a.id}?wrong=1`} allHref={`/results/${a.id}`} />
    </div>
  );
}
