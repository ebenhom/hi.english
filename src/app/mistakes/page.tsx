import { Lightbulb } from "lucide-react";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { toggleMistake, deleteMistake } from "@/lib/actions/student";

export const dynamic = "force-dynamic";

export default async function Mistakes({ searchParams }: { searchParams: Promise<{ all?: string }> }) {
  const u = await requireUser();
  const sp = await searchParams;
  const list = await prisma.mistake.findMany({ where: { userId: u.id, ...(sp.all ? {} : { resolved: false }) }, orderBy: { createdAt: "desc" }, take: 300 });
  const sources = [...new Set(list.map((m) => m.source))];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="h1">Sổ lỗi sai</h1><p className="muted">Mọi câu làm sai được tự lưu ở đây. Xem lại vào thứ Bảy, hiểu rồi thì bấm &quot;Đã hiểu&quot;.</p></div>
        <Link href={sp.all ? "/mistakes" : "/mistakes?all=1"} className="btn-secondary">{sp.all ? "Chỉ hiện lỗi chưa xử lý" : "Hiện tất cả"}</Link>
      </div>
      {sources.map((src) => (
        <div key={src} className="card">
          <h2 className="h2 mb-3">{src}</h2>
          <ul className="space-y-3">
            {list.filter((m) => m.source === src).map((m) => (
              <li key={m.id} className={`rounded-xl p-3 ring-1 ring-powder ${m.resolved ? "opacity-50" : ""}`}>
                <p className="text-sm font-semibold">{m.question}</p>
                <p className="mt-1 text-sm"><span className="text-bad">Bạn: {m.yourAnswer}</span> · <span className="text-ok">Đúng: {m.correctAnswer}</span></p>
                {m.explanation && <p className="mt-1 flex gap-1.5 text-sm text-denim"><Lightbulb size={16} className="mt-0.5 shrink-0" />{m.explanation}</p>}
                <div className="mt-2 flex gap-3 text-xs">
                  <form action={toggleMistake.bind(null, m.id, !m.resolved)}><button className="link">{m.resolved ? "Đánh dấu chưa hiểu" : "✓ Đã hiểu"}</button></form>
                  {m.sourceUrl && <Link href={m.sourceUrl} className="link">Làm lại bài</Link>}
                  <form action={deleteMistake.bind(null, m.id)}><button className="text-bad hover:underline">Xóa</button></form>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {list.length === 0 && <div className="card text-center muted">Không có lỗi sai nào cần xem lại. Giỏi lắm!</div>}
    </div>
  );
}
