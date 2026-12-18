import { isScored } from "@/lib/questions";
import { VISIBILITY_SHORT } from "@/lib/access";
import Link from "next/link";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminGrammar() {
  const list = await prisma.grammarLesson.findMany({ orderBy: [{ order: "asc" }, { createdAt: "asc" }] });
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between"><h1 className="h1">Bài ngữ pháp</h1><Link href="/admin/grammar/new" className="btn">+ Bài mới</Link></div>
      <div className="card overflow-x-auto">
        <table className="table">
          <thead><tr><th>#</th><th>Tên bài</th><th>Chủ điểm</th><th>Level</th><th>Số câu</th><th>Trạng thái</th></tr></thead>
          <tbody>
            {list.map((g) => (
              <tr key={g.id}><td>{g.order}</td><td><Link className="link" href={`/admin/grammar/${g.id}`}>{g.title}</Link></td><td>{g.topic}</td><td>{g.level}</td><td>{(g.exercises as any[]).filter(isScored).length}</td><td>{g.published ? VISIBILITY_SHORT[g.visibility] : "Nháp"}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
