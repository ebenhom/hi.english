import Link from "next/link";
import VisibilityField from "@/components/VisibilityField";
import { studentOptions } from "@/lib/students";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { saveVocabSet, deleteVocabSet, importWords, saveWord, deleteWord } from "@/lib/actions/admin";
import ConfirmButton from "@/components/ConfirmButton";
import { EXAMS } from "@/lib/exams";

export const dynamic = "force-dynamic";

const FIELDS: [string, string][] = [["word", "Từ *"], ["ipa", "Phiên âm IPA"], ["pos", "Từ loại"], ["meaningVi", "Nghĩa tiếng Việt *"], ["definition", "Định nghĩa tiếng Anh"], ["example", "Câu ví dụ"], ["collocations", "Collocation"], ["synonyms", "Đồng/trái nghĩa"], ["wordFamily", "Word family"], ["imageUrl", "Link ảnh"]];

export default async function EditSet({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ edit?: string }> }) {
  const { id } = await params;
  const students = await studentOptions();
  const sp = await searchParams;
  const set = await prisma.vocabSet.findUnique({ where: { id }, include: { words: { orderBy: { order: "asc" } } } });
  if (!set) notFound();
  const editing = set.words.find((w) => w.id === sp.edit);
  return (
    <div className="space-y-5">
      <Link href="/admin/vocab" className="link text-sm">← Bộ từ vựng</Link>
      <form action={saveVocabSet} className="card grid gap-3 md:grid-cols-4">
        <input type="hidden" name="id" value={set.id} />
        <div className="md:col-span-2"><label className="label">Tên</label><input name="title" className="input" defaultValue={set.title} /></div>
        <div><label className="label">Chủ đề</label><input name="topic" className="input" defaultValue={set.topic} /></div>
        <div><label className="label">Level</label><input name="level" className="input" defaultValue={set.level} /></div>
        <div className="md:col-span-2"><label className="label">Mô tả</label><input name="description" className="input" defaultValue={set.description ?? ""} /></div>
        <div><label className="label">Loại</label><select name="exam" className="input" defaultValue={set.exam}>{EXAMS.map((e) => <option key={e.key} value={e.key}>{e.label}</option>)}</select></div>
        <VisibilityField className="md:col-span-2" students={students} visibility={set.visibility} allowed={set.allowedUserIds} />
        <label className="flex items-end gap-2 pb-2 text-sm"><input type="checkbox" name="published" defaultChecked={set.published} /> Đăng (bỏ tích = nháp)</label>
        <div className="flex gap-2 md:col-span-4"><button className="btn">Lưu thông tin</button></div>
      </form>
      <form action={deleteVocabSet.bind(null, set.id)}><ConfirmButton message="Xóa cả bộ từ này?">Xóa bộ từ</ConfirmButton></form>

      <form action={saveWord.bind(null, set.id)} className="card space-y-3" key={editing?.id ?? "new"}>
        <h2 className="h2">{editing ? `Sửa từ: ${editing.word}` : "Thêm 1 từ"}</h2>
        {editing && <input type="hidden" name="id" value={editing.id} />}
        <div className="grid gap-3 md:grid-cols-3">
          {FIELDS.map(([k, label]) => (
            <div key={k} className={k === "example" || k === "definition" ? "md:col-span-3" : ""}><label className="label">{label}</label><input name={k} className="input" defaultValue={(editing as any)?.[k] ?? ""} /></div>
          ))}
        </div>
        <div className="flex gap-2"><button className="btn">{editing ? "Lưu thay đổi" : "+ Thêm từ"}</button>{editing && <Link href={`/admin/vocab/${set.id}`} className="btn-secondary">Hủy</Link>}</div>
        <p className="text-xs text-denim">Mẹo: tra phiên âm, ví dụ ở Cambridge Dictionary; collocation ở ozdic.com.</p>
      </form>

      <form action={importWords.bind(null, set.id)} className="card space-y-3">
        <h2 className="h2">Nhập hàng loạt (copy từ Excel/Google Sheets)</h2>
        <p className="text-sm text-denim">Mỗi dòng 1 từ, các cột cách nhau bằng dấu Tab (dán trực tiếp từ Excel) hoặc dấu |, theo thứ tự:<br /><code>từ | IPA | từ loại | nghĩa Việt | định nghĩa Anh | ví dụ | collocation | đồng/trái nghĩa | word family | link ảnh</code></p>
        <textarea name="list" rows={8} className="input font-mono text-xs" placeholder={"obesity | /əʊˈbiːsəti/ | n | béo phì | the state of being very fat | Obesity is a growing problem. | rising obesity | overweight"} />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="replace" /> Xóa toàn bộ từ cũ trước khi nhập</label>
        <button className="btn">Nhập</button>
      </form>

      <div className="card overflow-x-auto">
        <h2 className="h2 mb-3">{set.words.length} từ</h2>
        <table className="table">
          <thead><tr><th>Từ</th><th>IPA</th><th>Nghĩa</th><th>Ví dụ</th><th></th></tr></thead>
          <tbody>
            {set.words.map((w) => (
              <tr key={w.id}>
                <td className="font-semibold">{w.word} <span className="text-xs text-denim">{w.pos}</span></td>
                <td>{w.ipa}</td><td>{w.meaningVi}</td><td className="max-w-xs text-xs text-denim">{w.example}</td>
                <td className="whitespace-nowrap">
                  <Link href={`/admin/vocab/${set.id}?edit=${w.id}`} className="link mr-3 text-xs">Sửa</Link>
                  <form action={deleteWord.bind(null, set.id, w.id)} className="inline"><button className="text-xs text-bad hover:underline">Xóa</button></form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
