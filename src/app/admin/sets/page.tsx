import Link from "next/link";
import { prisma } from "@/lib/db";
import { saveTestSet } from "@/lib/actions/admin";
import { EXAMS, examLabel } from "@/lib/exams";
import { VISIBILITY_SHORT } from "@/lib/access";
import { SKILL_LABEL } from "@/lib/stats";
import { studentOptions } from "@/lib/students";
import VisibilityField from "@/components/VisibilityField";

export const dynamic = "force-dynamic";

export default async function AdminSets() {
  const [sets, students] = await Promise.all([
    prisma.testSet.findMany({ orderBy: { createdAt: "desc" }, include: { tests: { select: { skill: true }, orderBy: { setOrder: "asc" } } } }),
    studentOptions(),
  ]);
  return (
    <div className="space-y-5">
      <div>
        <h1 className="h1">Bộ đề nhiều kỹ năng</h1>
        <p className="muted">Gom 2, 3 hoặc cả 4 kỹ năng (Listening, Reading, Writing, Speaking) thành một bộ đề, ví dụ một đề IELTS full. Học sinh làm lần lượt từng kỹ năng; phần trắc nghiệm chấm ngay, Writing/Speaking chờ giáo viên chấm. Đủ band các kỹ năng thì hiện band tổng.</p>
      </div>
      <form action={saveTestSet} className="card grid gap-3 md:grid-cols-4">
        <h2 className="h2 md:col-span-4">Tạo bộ đề mới</h2>
        <div className="md:col-span-2"><label className="label">Tên bộ đề</label><input name="title" className="input" required placeholder="IELTS Full Test 1" /></div>
        <div><label className="label">Loại đề</label><select name="exam" className="input" defaultValue="IELTS">{EXAMS.map((e) => <option key={e.key} value={e.key}>{e.label}</option>)}</select></div>
        <div><label className="label">Dạng</label><select name="kind" className="input" defaultValue="MOCK"><option value="MOCK">Đề thi thử</option><option value="PRACTICE">Bài tập</option></select></div>
        <div className="md:col-span-2"><label className="label">Mô tả</label><input name="description" className="input" placeholder="Làm đủ 4 kỹ năng trong 1 buổi..." /></div>
        <VisibilityField className="md:col-span-2" students={students} />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="published" defaultChecked /> Đăng (bỏ tích = nháp)</label>
        <button className="btn md:col-span-4">+ Tạo bộ đề</button>
      </form>
      <div className="card overflow-x-auto">
        <table className="table">
          <thead><tr><th>Bộ đề</th><th>Loại</th><th>Kỹ năng</th><th>Ai được dùng</th></tr></thead>
          <tbody>
            {sets.map((s) => (
              <tr key={s.id}>
                <td><Link className="link" href={`/admin/sets/${s.id}`}>{s.title}</Link>{!s.published && <span className="badge ml-2">Nháp</span>}</td>
                <td>{examLabel(s.exam)}</td>
                <td className="text-xs">{s.tests.map((t) => SKILL_LABEL[t.skill]).join(" · ") || "Chưa có bài"}</td>
                <td className="text-xs">{VISIBILITY_SHORT[s.visibility]}{s.visibility === "SELECTED" ? ` (${s.allowedUserIds.length})` : ""}</td>
              </tr>
            ))}
            {sets.length === 0 && <tr><td colSpan={4} className="muted">Chưa có bộ đề.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
