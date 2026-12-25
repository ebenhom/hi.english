import { AlertTriangle } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/session";
import { visibleWhere, canSee } from "@/lib/access";
import ExerciseRunner from "@/components/ExerciseRunner";
import { loadProgress } from "@/lib/progress-server";
import { Question } from "@/lib/questions";
import VideoEmbed from "@/components/VideoEmbed";
import StudentsOnly from "@/components/StudentsOnly";
import { isScored } from "@/lib/questions";
import { Shuffle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const u = await getSessionUser();
  const { id } = await params;
  const l = await prisma.grammarLesson.findUnique({ where: { id } });
  if (!l || (!l.published && u?.role !== "ADMIN")) notFound();
  if (!canSee(l, u)) return <StudentsOnly />;
  const extra = await prisma.test.findMany({ where: { published: true, grammarIds: { has: l.id }, ...visibleWhere(u) }, orderBy: { createdAt: "asc" }, select: { id: true, title: true, questions: true, grammarIds: true } });
  return (
    <div className="space-y-5">
      <Link href="/grammar" className="link text-sm">← Ngữ pháp</Link>
      <div><span className="badge">{l.topic}</span> <span className="badge bg-ocean/40">{l.level.replace(/\s*\([^)]*\)\s*$/, "")}</span><h1 className="h1 mt-2">{l.title}</h1></div>
      <div className="grid gap-5 lg:grid-cols-5">
        <div className="space-y-5 lg:col-span-3">
          <article className="card prose-blue"><ReactMarkdown remarkPlugins={[remarkGfm]}>{l.content}</ReactMarkdown></article>
          {l.commonErrors && (
            <div className="card border-l-4 border-warn prose-blue"><h2 className="flex items-center gap-2"><AlertTriangle size={18} className="text-denim" />Lỗi người Việt hay gặp</h2><ReactMarkdown remarkPlugins={[remarkGfm]}>{l.commonErrors}</ReactMarkdown></div>
          )}
          {l.videoUrl && <VideoEmbed url={l.videoUrl} />}
        </div>
        <div className="lg:col-span-2">
          <div className="card lg:sticky lg:top-20">
            <h2 className="h2 mb-3">Bài tập</h2>
            <ExerciseRunner grammarLessonId={l.id} questions={l.exercises as unknown as Question[]} loggedIn={!!u} saved={await loadProgress(u?.id, `grammar:${l.id}`)} />
            {extra.length > 0 && (
              <div className="mt-5 border-t border-powder pt-4">
                <h3 className="mb-2 flex items-center gap-2 font-bold"><Shuffle size={16} />Bài tập thêm</h3>
                <ul className="space-y-2">
                  {extra.map((t) => (
                    <li key={t.id}><Link href={`/practice/${t.id}`} className="flex items-center justify-between rounded-xl bg-cloud px-3 py-2 text-sm transition hover:bg-powder">
                      <span className="font-semibold">{t.title}</span>
                      <span className="text-xs text-denim">{(t.questions as any[]).filter(isScored).length} câu{t.grammarIds.length > 1 ? ` · trộn ${t.grammarIds.length} bài` : ""}</span>
                    </Link></li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
