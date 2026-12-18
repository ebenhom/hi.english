import Link from "next/link";
import VisibilityField from "@/components/VisibilityField";
import { studentOptions } from "@/lib/students";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { saveGrammar, deleteGrammar } from "@/lib/actions/admin";
import { questionsToText, Question } from "@/lib/questions";
import SaveForm from "@/components/SaveForm";
import QuestionHelp from "@/components/QuestionHelp";
import ConfirmButton from "@/components/ConfirmButton";

export const dynamic = "force-dynamic";

export default async function EditGrammar({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const students = await studentOptions();
  const g = id === "new" ? null : await prisma.grammarLesson.findUnique({ where: { id } });
  if (id !== "new" && !g) notFound();
  return (
    <div className="space-y-4">
      <Link href="/admin/grammar" className="link text-sm">← Bài ngữ pháp</Link>
      <h1 className="h1">{g ? `Sửa: ${g.title}` : "Bài ngữ pháp mới"}</h1>
      <div className="card">
        <SaveForm action={saveGrammar}>
          {g && <input type="hidden" name="id" value={g.id} />}
          <div className="grid gap-3 md:grid-cols-4">
            <div className="md:col-span-2"><label className="label">Tên bài</label><input name="title" className="input" defaultValue={g?.title} required /></div>
            <div><label className="label">Chủ điểm</label><input name="topic" className="input" defaultValue={g?.topic} placeholder="Thì / Mệnh đề / ..." required /></div>
            <div><label className="label">Level</label><input name="level" className="input" defaultValue={g?.level} placeholder="Nền tảng / Nâng cao" required /></div>
            <div><label className="label">Thứ tự</label><input name="order" type="number" className="input" defaultValue={g?.order ?? 0} /></div>
            <div className="md:col-span-2"><label className="label">Link video YouTube</label><input name="videoUrl" className="input" defaultValue={g?.videoUrl ?? ""} /></div>
            <VisibilityField className="md:col-span-2" students={students} visibility={g?.visibility ?? "PUBLIC"} allowed={g?.allowedUserIds ?? []} />
            <label className="flex items-end gap-2 pb-2 text-sm"><input type="checkbox" name="published" defaultChecked={g?.published ?? true} /> Đăng (bỏ tích = nháp)</label>
          </div>
          <div><label className="label">Lý thuyết (Markdown: ## tiêu đề, **đậm**, bảng | a | b |)</label><textarea name="content" rows={14} className="input font-mono text-xs" defaultValue={g?.content} required /></div>
          <div><label className="label">Lỗi người Việt hay gặp</label><textarea name="commonErrors" rows={5} className="input font-mono text-xs" defaultValue={g?.commonErrors ?? ""} /></div>
          <div><label className="label">Bài tập</label><QuestionHelp /><textarea name="exercises" rows={12} className="input mt-2 font-mono text-xs" defaultValue={g ? questionsToText(g.exercises as unknown as Question[]) : ""} /></div>
        </SaveForm>
      </div>
      {g && <form action={deleteGrammar.bind(null, g.id)}><ConfirmButton message="Xóa bài ngữ pháp này?">Xóa bài</ConfirmButton></form>}
    </div>
  );
}
