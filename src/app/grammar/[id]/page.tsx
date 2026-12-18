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

export const dynamic = "force-dynamic";

export default async function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const u = await getSessionUser();
  const { id } = await params;
  const l = await prisma.grammarLesson.findUnique({ where: { id } });
  if (!l || (!l.published && u?.role !== "ADMIN")) notFound();
  if (!canSee(l, u)) return <StudentsOnly />;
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
          </div>
        </div>
      </div>
    </div>
  );
}
