import Link from "next/link";
import { prisma } from "@/lib/db";
import { SKILL_LABEL } from "@/lib/stats";
import { fmtBand } from "@/lib/band";

export const dynamic = "force-dynamic";

export default async function GradingQueue({ searchParams }: { searchParams: Promise<{ done?: string }> }) {
  const sp = await searchParams;
  const list = await prisma.attempt.findMany({
    where: { skill: { in: ["WRITING", "SPEAKING"] }, status: sp.done ? "GRADED" : "SUBMITTED" },
    orderBy: { createdAt: sp.done ? "desc" : "asc" }, take: 100,
    include: { user: { select: { name: true, email: true } }, test: { select: { title: true } } },
  });
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="h1">{sp.done ? "Bài đã chấm" : "Hàng chờ chấm"}</h1>
        <Link href={sp.done ? "/admin/grading" : "/admin/grading?done=1"} className="btn-secondary">{sp.done ? "Xem bài chờ chấm" : "Xem bài đã chấm"}</Link>
      </div>
      <div className="card overflow-x-auto">
        <table className="table">
          <thead><tr><th>Nộp lúc</th><th>Học sinh</th><th>Bài</th><th>Kỹ năng</th><th>{sp.done ? "Band" : ""}</th><th></th></tr></thead>
          <tbody>
            {list.map((a) => (
              <tr key={a.id}>
                <td className="whitespace-nowrap">{a.createdAt.toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}</td>
                <td>{a.user.name || a.user.email}</td>
                <td>{a.test?.title}</td>
                <td>{a.skill && SKILL_LABEL[a.skill]}</td>
                <td>{sp.done ? fmtBand(a.band) : ""}</td>
                <td><Link href={`/admin/grading/${a.id}`} className="btn btn-sm">{sp.done ? "Sửa" : "Chấm"}</Link></td>
              </tr>
            ))}
            {list.length === 0 && <tr><td colSpan={6} className="muted">Không có bài nào.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
