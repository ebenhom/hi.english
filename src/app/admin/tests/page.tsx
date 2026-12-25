import { VISIBILITY_SHORT } from "@/lib/access";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { SKILL_LABEL } from "@/lib/stats";
import { examLabel } from "@/lib/exams";

export const dynamic = "force-dynamic";

export default async function AdminTests() {
  const list = await prisma.test.findMany({ orderBy: [{ skill: "asc" }, { createdAt: "desc" }], include: { _count: { select: { attempts: true } }, set: { select: { id: true, title: true } } } });
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="h1">Đề & bài luyện</h1><p className="muted">Một đề có thể gồm nhiều part/passage, mỗi part có file, link, câu hỏi và đáp án riêng. Loại <b>Bài tập</b> dùng cho đề từ vựng, ngữ pháp, đề thi tổng hợp (chấm tự động, không tính vào điểm 4 kỹ năng).</p></div>
        <div className="flex flex-wrap gap-2">{["READING", "LISTENING", "WRITING", "SPEAKING", "GENERAL"].map((k) => <Link key={k} href={`/admin/tests/new?skill=${k}`} className="btn-secondary btn-sm">+ {SKILL_LABEL[k]}</Link>)}</div></div>
      <div className="card overflow-x-auto">
        <table className="table">
          <thead><tr><th>Tên</th><th>Loại đề</th><th>Kỹ năng</th><th>Loại</th><th>Dạng câu</th><th>Part</th><th>Lượt làm</th><th>Trạng thái</th></tr></thead>
          <tbody>
            {list.map((t) => (
              <tr key={t.id}><td><Link className="link" href={`/admin/tests/${t.id}`}>{t.title}</Link>{t.set && <div className="text-xs">Bộ đề: <Link className="link" href={`/admin/sets/${t.set.id}`}>{t.set.title}</Link></div>}</td><td>{examLabel(t.exam)}</td><td>{SKILL_LABEL[t.skill]}</td><td>{t.kind === "MOCK" ? "Đề thi thử" : "Bài luyện"}</td><td className="text-xs">{t.questionType}{t.tags.length > 0 && <div className="text-denim">{t.tags.join(", ")}</div>}</td><td>{Array.isArray(t.sections) && t.sections.length ? t.sections.length : 1}</td><td>{t._count.attempts}</td><td className="text-xs">{t.published ? VISIBILITY_SHORT[t.visibility] : "Nháp"}{t.isPlacement && <div className="text-ok">Kiểm tra đầu vào</div>}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
