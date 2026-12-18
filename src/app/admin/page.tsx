import { AlertTriangle, Flame } from "lucide-react";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { getStudentStats, getAssignmentsFor, SKILLS, SKILL_LABEL } from "@/lib/stats";
import { fmtBand } from "@/lib/band";
import StatCard from "@/components/StatCard";

export const dynamic = "force-dynamic";

export default async function AdminHome() {
  const students = await prisma.user.findMany({ where: { role: "STUDENT" }, orderBy: { createdAt: "asc" } });
  const rows = await Promise.all(students.map(async (s) => {
    const [st, asg] = await Promise.all([getStudentStats(s.id), getAssignmentsFor(s.id)]);
    const inactiveDays = s.lastActiveAt ? Math.floor((Date.now() - s.lastActiveAt.getTime()) / 86400000) : null;
    return { s, st, doneRate: asg.length ? Math.round((asg.filter((a) => a.done).length / asg.length) * 100) : null, inactiveDays };
  }));
  const pending = await prisma.attempt.count({ where: { status: "SUBMITTED" } });
  const weekAgo = new Date(Date.now() - 7 * 86400000);
  const weekAttempts = await prisma.attempt.count({ where: { createdAt: { gte: weekAgo } } });
  return (
    <div className="space-y-6">
      <h1 className="h1">Dashboard lớp</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard dark label="Học sinh" value={students.length} />
        <StatCard label="Bài chờ chấm" value={<Link href="/admin/grading" className="hover:underline">{pending}</Link>} />
        <StatCard label="Bài làm 7 ngày qua" value={weekAttempts} />
      </div>
      <div className="card overflow-x-auto">
        <table className="table">
          <thead>
            <tr><th>Học sinh</th>{SKILLS.map((k) => <th key={k}>{SKILL_LABEL[k]}</th>)}<th>IELTS overall</th><th>Mục tiêu</th><th>Luyện chung</th><th>% bài giao</th><th>Từ đã thuộc</th><th>Hoạt động gần nhất</th></tr>
          </thead>
          <tbody>
            {rows.map(({ s, st, doneRate, inactiveDays }) => (
              <tr key={s.id}>
                <td><Link href={`/admin/students/${s.id}`} className="link">{s.name || s.email}</Link><div className="text-xs text-denim">{s.email}</div></td>
                {SKILLS.map((k) => <td key={k}>{fmtBand(st.bySkill[k].all == null ? null : Math.round(st.bySkill[k].all! * 2) / 2)}</td>)}
                <td className="font-bold">{fmtBand(st.overall)}</td>
                <td>{fmtBand(s.targetBand)}</td>
                <td>{st.generalAvg == null ? "–" : `${st.generalAvg.toFixed(1)}/10`}</td>
                <td>{doneRate == null ? "–" : `${doneRate}%`}</td>
                <td>{st.learned}</td>
                <td>
                  {inactiveDays == null ? <span className="text-denim">Chưa học</span> : inactiveDays > 3 ? <span className="badge bg-bad/15 text-bad"><AlertTriangle size={12} className="mr-1 inline" />{inactiveDays} ngày chưa học</span> : inactiveDays === 0 ? "Hôm nay" : `${inactiveDays} ngày trước`}
                  {st.streak > 1 && <div className="flex items-center gap-1 text-xs"><Flame size={12} className="text-denim" />{st.streak} ngày liên tục</div>}
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={11} className="muted">Chưa có học sinh. Học sinh tự đăng ký hoặc bạn tạo tài khoản ở mục Tài khoản.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
