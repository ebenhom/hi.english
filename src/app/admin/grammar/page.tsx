import { isScored } from "@/lib/questions";
import { VISIBILITY_SHORT } from "@/lib/access";
import Link from "next/link";
import { prisma } from "@/lib/db";
import GrammarTools from "@/components/GrammarTools";
import { studentOptions } from "@/lib/students";

export const dynamic = "force-dynamic";

export default async function AdminGrammar() {
  const [list, students, mixes] = await Promise.all([
    prisma.grammarLesson.findMany({ orderBy: [{ order: "asc" }, { createdAt: "asc" }] }),
    studentOptions(),
    prisma.test.findMany({ where: { OR: [{ grammarIds: { isEmpty: false } }, { tags: { has: "Ngữ pháp" } }] }, orderBy: { createdAt: "desc" }, select: { id: true, title: true, grammarIds: true, published: true } }),
  ]);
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
      <GrammarTools students={students} lessons={list.map((g) => ({ id: g.id, title: g.title, topic: g.topic, count: (g.exercises as any[]).filter(isScored).length }))} />
      {mixes.length > 0 && (
        <div className="card">
          <h2 className="h2 mb-2">Bài tập ngữ pháp thêm ({mixes.length})</h2>
          <ul className="space-y-1 text-sm">{mixes.map((t) => <li key={t.id}><Link className="link" href={`/admin/tests/${t.id}`}>{t.title}</Link> <span className="text-xs text-denim">· gắn vào {t.grammarIds.length} bài{t.published ? "" : " · nháp"}</span></li>)}</ul>
        </div>
      )}
    </div>
  );
}
