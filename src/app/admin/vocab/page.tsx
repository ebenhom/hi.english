import Link from "next/link";
import { VISIBILITY_SHORT } from "@/lib/access";
import VisibilityField from "@/components/VisibilityField";
import { studentOptions } from "@/lib/students";
import { prisma } from "@/lib/db";
import { saveVocabSet } from "@/lib/actions/admin";
import { EXAMS } from "@/lib/exams";

export const dynamic = "force-dynamic";

export default async function AdminVocab() {
  const sets = await prisma.vocabSet.findMany({ orderBy: [{ topic: "asc" }, { level: "asc" }], include: { _count: { select: { words: true } } } });
  const students = await studentOptions();
  return (
    <div className="space-y-5">
      <h1 className="h1">Bộ từ vựng</h1>
      <form action={saveVocabSet} className="card grid gap-3 md:grid-cols-5">
        <input name="title" className="input md:col-span-2" placeholder="Tên bộ từ (vd: Health – Band 5.5)" required />
        <input name="topic" className="input" placeholder="Chủ đề (Health)" required />
        <input name="level" className="input" placeholder="Level (Band 5.5 / B1)" required />
        <select name="exam" className="input" defaultValue="GENERAL">{EXAMS.map((e) => <option key={e.key} value={e.key}>{e.label}</option>)}</select>
        <input name="description" className="input md:col-span-3" placeholder="Mô tả (không bắt buộc)" />
        <VisibilityField students={students} />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="published" defaultChecked /> Hiển thị</label>
        <button className="btn md:col-span-5">+ Tạo bộ từ mới</button>
      </form>
      <div className="card overflow-x-auto">
        <table className="table">
          <thead><tr><th>Tên</th><th>Chủ đề</th><th>Level</th><th>Số từ</th><th>Trạng thái</th></tr></thead>
          <tbody>
            {sets.map((s) => (
              <tr key={s.id}>
                <td><Link className="link" href={`/admin/vocab/${s.id}`}>{s.title}</Link></td>
                <td>{s.topic}</td><td>{s.level}</td><td>{s._count.words}</td>
                <td>{s.published ? VISIBILITY_SHORT[s.visibility] : <span className="text-denim">Nháp</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
