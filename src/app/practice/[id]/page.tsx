import { isObjectiveSkill } from "@/lib/stats";
import Link from "next/link";
import StudentsOnly from "@/components/StudentsOnly";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/session";
import { canSee } from "@/lib/access";
import { getSections } from "@/lib/sections";
import TestRunner from "@/components/TestRunner";
import ProductiveRunner from "@/components/ProductiveRunner";
import { loadProgress } from "@/lib/progress-server";

export const dynamic = "force-dynamic";

export default async function TakeTest({ params }: { params: Promise<{ id: string }> }) {
  const u = await getSessionUser();
  const { id } = await params;
  const t = await prisma.test.findUnique({ where: { id }, include: { set: { select: { id: true, title: true } } } });
  const set = t?.set ?? null;
  if (!t || (!t.published && u?.role !== "ADMIN")) notFound();
  if (!canSee(t, u)) {
    return <StudentsOnly />;
  }
  const saved = await loadProgress(u?.id, `test:${t.id}`);
  const base = { id: t.id, title: t.title, exam: t.exam, skill: t.skill, instructions: t.instructions, timeLimit: t.timeLimit, tips: t.tips, sections: getSections(t) };
  return (
    <div className="space-y-4">
      {set ? <Link href={`/practice/set/${set.id}`} className="link text-sm">← Bộ đề: {set.title}</Link> : <Link href="/practice" className="link text-sm">← Luyện tập</Link>}
      {!u && <p className="rounded-lg bg-powder/60 p-3 text-sm">Bạn đang làm bài với tư cách khách: vẫn được chấm điểm nhưng kết quả không được lưu. <Link href="/login" className="link">Đăng nhập</Link></p>}
      {isObjectiveSkill(t.skill) ? (
        <TestRunner test={{ ...base, isPlacement: t.isPlacement }} loggedIn={!!u} saved={saved} />
      ) : (
        <ProductiveRunner test={{ ...base, sampleAnswer: t.sampleAnswer, questionType: t.questionType }} loggedIn={!!u} saved={saved} />
      )}
    </div>
  );
}
