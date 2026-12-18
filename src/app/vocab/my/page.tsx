import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { addPersonalWord, deletePersonalWord } from "@/lib/actions/student";
import SpeakButton from "@/components/SpeakButton";

export const dynamic = "force-dynamic";

export default async function MyWords() {
  const u = await requireUser();
  const words = await prisma.personalWord.findMany({ where: { userId: u.id }, orderBy: { createdAt: "desc" } });
  return (
    <div className="space-y-4">
      <Link href="/vocab" className="link text-sm">← Từ vựng</Link>
      <h1 className="h1">Sổ từ của tôi</h1>
      <p className="muted">Ghi lại từ mới gặp khi đọc, nghe hoặc khi giáo viên sửa bài.</p>
      <form action={addPersonalWord} className="card grid gap-3 md:grid-cols-4">
        <input name="word" placeholder="Từ / cụm từ" className="input" required />
        <input name="meaning" placeholder="Nghĩa" className="input" required />
        <input name="note" placeholder="Ví dụ / ghi chú" className="input" />
        <button className="btn">Thêm</button>
      </form>
      <div className="card overflow-x-auto">
        <table className="table">
          <thead><tr><th>Từ</th><th>Nghĩa</th><th>Ghi chú</th><th></th></tr></thead>
          <tbody>
            {words.map((w) => (
              <tr key={w.id}>
                <td className="font-semibold">{w.word} <SpeakButton text={w.word} /></td>
                <td>{w.meaning}</td>
                <td className="text-denim">{w.note}</td>
                <td><form action={deletePersonalWord.bind(null, w.id)}><button className="text-xs text-bad hover:underline">Xóa</button></form></td>
              </tr>
            ))}
            {words.length === 0 && <tr><td colSpan={4} className="muted">Chưa có từ nào.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
