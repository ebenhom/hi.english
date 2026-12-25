import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronUp, ChevronDown, BookOpenText, Headphones, PenLine, Mic, Plus, Shapes } from "lucide-react";
import { prisma } from "@/lib/db";
import { saveTestSet, deleteTestSet, addTestToSet, removeTestFromSet, moveTestInSet } from "@/lib/actions/admin";
import { EXAMS } from "@/lib/exams";
import { SKILL_LABEL } from "@/lib/stats";
import { getSections } from "@/lib/sections";
import { studentOptions } from "@/lib/students";
import VisibilityField from "@/components/VisibilityField";
import ConfirmButton from "@/components/ConfirmButton";

export const dynamic = "force-dynamic";
const ICON = { READING: BookOpenText, LISTENING: Headphones, WRITING: PenLine, SPEAKING: Mic, GENERAL: Shapes } as const;
const ORDER = ["LISTENING", "READING", "WRITING", "SPEAKING"] as const;

export default async function EditSet({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [set, students, free] = await Promise.all([
    prisma.testSet.findUnique({ where: { id }, include: { tests: { orderBy: [{ setOrder: "asc" }, { createdAt: "asc" }] } } }),
    studentOptions(),
    prisma.test.findMany({ where: { setId: null, isPlacement: false }, orderBy: [{ skill: "asc" }, { title: "asc" }], select: { id: true, title: true, skill: true } }),
  ]);
  if (!set) notFound();
  const has = new Set(set.tests.map((t) => t.skill));
  return (
    <div className="space-y-5">
      <Link href="/admin/sets" className="link text-sm">← Bộ đề</Link>
      <h1 className="h1">{set.title}</h1>

      <form action={saveTestSet} className="card grid gap-3 md:grid-cols-4">
        <input type="hidden" name="id" value={set.id} />
        <div className="md:col-span-2"><label className="label">Tên bộ đề</label><input name="title" className="input" defaultValue={set.title} required /></div>
        <div><label className="label">Loại đề</label><select name="exam" className="input" defaultValue={set.exam}>{EXAMS.map((e) => <option key={e.key} value={e.key}>{e.label}</option>)}</select></div>
        <div><label className="label">Dạng</label><select name="kind" className="input" defaultValue={set.kind}><option value="MOCK">Đề thi thử</option><option value="PRACTICE">Bài tập</option></select></div>
        <div className="md:col-span-2"><label className="label">Mô tả</label><input name="description" className="input" defaultValue={set.description ?? ""} /></div>
        <VisibilityField className="md:col-span-2" students={students} visibility={set.visibility} allowed={set.allowedUserIds} />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="published" defaultChecked={set.published} /> Đăng (bỏ tích = nháp)</label>
        <p className="text-xs text-denim md:col-span-3">Các bài trong bộ đề tự dùng chung chế độ “Ai được dùng” này.</p>
        <button className="btn md:col-span-4">Lưu thông tin bộ đề</button>
      </form>

      <div className="card space-y-3">
        <h2 className="h2">Các kỹ năng trong bộ đề ({set.tests.length})</h2>
        {set.tests.length === 0 && <p className="muted">Chưa có bài nào. Tạo bài mới cho từng kỹ năng bên dưới, hoặc thêm bài có sẵn.</p>}
        <ul className="divide-y divide-cloud">
          {set.tests.map((t, i) => {
            const Icon = ICON[t.skill];
            const parts = getSections(t).length;
            return (
              <li key={t.id} className="flex flex-wrap items-center gap-3 py-2.5">
                <span className="badge inline-flex items-center gap-1"><Icon size={13} />{SKILL_LABEL[t.skill]}</span>
                <Link href={`/admin/tests/${t.id}`} className="link flex-1 font-semibold">{t.title}</Link>
                <span className="text-xs text-denim">{parts} part{t.timeLimit ? ` · ${t.timeLimit} phút` : ""}</span>
                <form action={moveTestInSet.bind(null, t.id, -1)}><button disabled={i === 0} className="rounded p-1 hover:bg-cloud disabled:opacity-30" title="Lên"><ChevronUp size={16} /></button></form>
                <form action={moveTestInSet.bind(null, t.id, 1)}><button disabled={i === set.tests.length - 1} className="rounded p-1 hover:bg-cloud disabled:opacity-30" title="Xuống"><ChevronDown size={16} /></button></form>
                <form action={removeTestFromSet.bind(null, t.id)}><button className="text-xs text-bad hover:underline">Bỏ khỏi bộ đề</button></form>
              </li>
            );
          })}
        </ul>
        <div className="flex flex-wrap gap-2 border-t border-cloud pt-3">
          {ORDER.map((k) => (
            <Link key={k} href={`/admin/tests/new?skill=${k}&set=${set.id}`} className={has.has(k) ? "btn-secondary btn-sm" : "btn btn-sm"}><Plus size={14} />Tạo bài {SKILL_LABEL[k]}</Link>
          ))}
        </div>
        {free.length > 0 && (
          <form action={addTestToSet.bind(null, set.id)} className="flex flex-wrap items-end gap-2">
            <div className="flex-1"><label className="label">Hoặc thêm bài có sẵn</label>
              <select name="testId" className="input">{free.map((t) => <option key={t.id} value={t.id}>[{SKILL_LABEL[t.skill]}] {t.title}</option>)}</select>
            </div>
            <button className="btn-secondary">Thêm vào bộ đề</button>
          </form>
        )}
      </div>

      <div className="flex gap-3">
        <Link href={`/practice/set/${set.id}`} className="btn-secondary">Xem như học sinh</Link>
        <form action={deleteTestSet.bind(null, set.id)}><ConfirmButton message="Xóa bộ đề? Các bài bên trong vẫn được giữ trong mục Đề & bài luyện.">Xóa bộ đề</ConfirmButton></form>
      </div>
    </div>
  );
}
