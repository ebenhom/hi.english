import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import AttemptView from "@/components/AttemptView";
import GradeForm from "@/components/GradeForm";

export const dynamic = "force-dynamic";

export default async function GradePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const a = await prisma.attempt.findUnique({ where: { id }, include: { test: true, grammarLesson: true, user: { select: { name: true, email: true } }, gradedBy: { select: { name: true, email: true } } } });
  if (!a) notFound();
  const templates = await prisma.commentTemplate.findMany({ orderBy: { createdAt: "asc" } });
  return (
    <div className="space-y-4">
      <Link href="/admin/grading" className="link text-sm">← Hàng chờ chấm</Link>
      <p className="font-semibold">Học sinh: {a.user.name || a.user.email}</p>
      <div className="grid gap-4 xl:grid-cols-[1fr_380px]">
        <AttemptView a={{ ...a, status: "SUBMITTED" }} />
        <div className="xl:sticky xl:top-20 xl:h-fit">
          <GradeForm attemptId={a.id} skill={a.skill ?? "WRITING"} exam={a.test?.exam ?? "GENERAL"} grade={a.grade} criteria={(a.criteria ?? {}) as Record<string, number>} feedback={a.feedback ?? ""} band={a.band} templates={templates.map((t) => t.text)} />
        </div>
      </div>
    </div>
  );
}
