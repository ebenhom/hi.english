import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { fmtBand } from "@/lib/band";
import { SKILL_LABEL } from "@/lib/stats";

export const dynamic = "force-dynamic";

export default async function Results() {
  const u = await requireUser();
  const list = await prisma.attempt.findMany({
    where: { userId: u.id }, orderBy: { createdAt: "desc" }, take: 200,
    select: { id: true, createdAt: true, skill: true, score: true, total: true, band: true, grade: true, status: true, mode: true, test: { select: { title: true } }, grammarLesson: { select: { title: true } } },
  });
  return (
    <div className="space-y-4">
      <h1 className="h1">Kết quả và nhận xét</h1>
      <div className="card overflow-x-auto">
        <table className="table">
          <thead><tr><th>Ngày</th><th>Bài</th><th>Kỹ năng</th><th>Điểm</th><th>Band / Điểm</th><th>Trạng thái</th></tr></thead>
          <tbody>
            {list.map((a) => (
              <tr key={a.id}>
                <td className="whitespace-nowrap">{a.createdAt.toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}</td>
                <td><Link href={`/results/${a.id}`} className="link">{a.test?.title ?? (a.grammarLesson ? `Ngữ pháp: ${a.grammarLesson.title}` : "Bài đã xóa")}</Link> {a.mode === "exam" && <span className="badge ml-1">Exam</span>}</td>
                <td>{a.skill ? SKILL_LABEL[a.skill] : a.test ? "Bài tập" : "Ngữ pháp"}</td>
                <td>{a.total ? `${a.score}/${a.total}` : "–"}</td>
                <td className="font-semibold">{a.band != null ? fmtBand(a.band) : a.grade != null ? `${a.grade}/10` : "–"}</td>
                <td>{a.status === "SUBMITTED" ? <span className="badge bg-warn/20">Chờ chấm</span> : <span className="badge bg-ok/15 text-ok">Đã chấm</span>}</td>
              </tr>
            ))}
            {list.length === 0 && <tr><td colSpan={6} className="muted">Chưa có bài nào.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
