import { Flame, Trophy } from "lucide-react";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { ROLE_LABEL } from "@/lib/access";
import { prisma } from "@/lib/db";
import { getStudentStats, getLeaderboard, getAssignmentsFor, SKILLS, SKILL_LABEL, SKILL_COLOR } from "@/lib/stats";
import { fmtBand } from "@/lib/band";
import { getExamInfo } from "@/lib/goals";
import ExamBanner from "@/components/ExamBanner";
import TaskList from "@/components/TaskList";
import LineChart from "@/components/LineChart";
import StatCard from "@/components/StatCard";
import HiBuddy from "@/components/HiBuddy";
import { visibleWhere } from "@/lib/access";
import { vnDay } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const u = await requireUser();
  const [me, stats, board, assignments, recentFeedback] = await Promise.all([
    prisma.user.findUnique({ where: { id: u.id } }),
    getStudentStats(u.id),
    getLeaderboard(),
    getAssignmentsFor(u.id),
    prisma.attempt.findMany({ where: { userId: u.id, status: "GRADED", feedback: { not: null } }, orderBy: { gradedAt: "desc" }, take: 3, include: { test: true } }),
  ]);
  const info = me ? await getExamInfo(me) : null;
  // "Từ của ngày": chọn theo ngày, giống nhau với mọi người trong cùng 1 ngày
  const wordWhere = { set: { published: true, ...visibleWhere(u) } };
  const wordCount = await prisma.word.count({ where: wordWhere });
  const dayNo = Math.floor(new Date(vnDay()).getTime() / 86400000);
  const wotd = wordCount ? await prisma.word.findFirst({ where: wordWhere, orderBy: { id: "asc" }, skip: (dayNo * 7) % wordCount, select: { word: true, ipa: true, meaningVi: true, example: true } }) : null;
  // task hôm nay: chưa xong, đã đến ngày bắt đầu, và hạn trong 2 ngày tới hoặc đã quá hạn
  const now = Date.now();
  const todayTasks = assignments.filter((a) => !a.done && (!a.startAt || a.startAt.getTime() <= now + 86400000) && (!a.dueAt || a.dueAt.getTime() <= now + 2 * 86400000));
  const nextTasks = todayTasks.length ? todayTasks : assignments.filter((a) => !a.done).slice(0, 3);
  const t0 = stats.attempts[0]?.createdAt.getTime() ?? 0;
  const series = SKILLS.map((s) => ({
    name: SKILL_LABEL[s],
    color: SKILL_COLOR[s],
    points: stats.attempts.filter((a) => a.skill === s).map((a) => ({ x: (a.createdAt.getTime() - t0) / 86400000, y: a.band!, label: a.test?.title })),
  })).filter((s) => s.points.length);
  const pendingAssign = assignments.filter((a) => !a.done);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="h1">Hi, {me?.name || "bạn"}!</h1>
          <p className="muted">{ROLE_LABEL[u.role]}{me?.targetBand ? ` · Mục tiêu band ${me.targetBand.toFixed(1)}` : ""}{me?.startBand ? ` · Hiện tại ${me.startBand.toFixed(1)}` : ""}</p>
        </div>
        {u.role === "ADMIN" && <Link href="/admin" className="btn">Vào trang quản trị</Link>}
      </div>

      <HiBuddy name={me?.name || "bạn"} streak={stats.streak} word={wotd} />

      {info ? <ExamBanner info={info} /> : (
        <div className="card flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm">Bạn chưa đặt mục tiêu. Chọn band hiện tại (chưa biết thì làm bài kiểm tra đầu vào), band mục tiêu, ngày bắt đầu và ngày thi.</p>
          <Link href="/goals" className="btn">Đặt mục tiêu</Link>
        </div>
      )}
      {u.role === "USER" && (
        <p className="rounded-xl bg-white p-3 text-sm text-denim ring-1 ring-powder">Bạn đang dùng tài khoản thường: luyện được mọi bài công khai. Bài và lộ trình riêng chỉ dành cho học sinh do giáo viên thêm vào lớp.</p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard dark label="IELTS overall trung bình" value={fmtBand(stats.overall)} sub={<>3 lần gần nhất: {fmtBand(stats.overallLast3)}{!stats.complete && stats.overall != null ? " · chưa đủ 4 kỹ năng" : ""}</>} />
        <StatCard label="Bài luyện chung" value={stats.generalAvg == null ? "–" : `${stats.generalAvg.toFixed(1)}/10`} sub={`${stats.generalCount} bài · Mục tiêu IELTS: ${me?.targetBand ? me.targetBand.toFixed(1) : "–"}`} />
        <StatCard label="Chuỗi ngày học" value={<span className="flex items-center gap-2"><Flame className={stats.streak > 0 ? "fx-flicker text-warn" : "text-denim"} size={28} />{stats.streak}</span>} sub={`Tổng ${stats.totalDays} ngày đã học`} />
        <StatCard label="Từ đã thuộc" value={stats.learned} sub={<Link className="link" href="/vocab/review">{stats.due} từ cần ôn hôm nay →</Link>} />
      </div>

      <div className="grid gap-4 lg:grid-cols-4">
        {SKILLS.map((s) => (
          <div key={s} className="card">
            <div className="flex items-center justify-between">
              <span className="font-semibold">{SKILL_LABEL[s]}</span>
              <span className="badge">{stats.bySkill[s].count} lần</span>
            </div>
            <div className="mt-2 text-3xl font-bold" style={{ color: SKILL_COLOR[s] === "#E0A100" ? "#243A5E" : SKILL_COLOR[s] }}>{fmtBand(stats.bySkill[s].all == null ? null : Math.round(stats.bySkill[s].all! * 2) / 2)}</div>
            <div className="text-xs text-denim">TB tất cả · 3 lần gần nhất: {fmtBand(stats.bySkill[s].last3 == null ? null : Math.round(stats.bySkill[s].last3! * 2) / 2)}</div>
            <div className="mt-3 h-2 rounded-full bg-cloud"><div className="h-2 rounded-full bg-ocean" style={{ width: `${((stats.bySkill[s].all ?? 0) / 9) * 100}%` }} /></div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <h2 className="h2 mb-3">Band IELTS theo thời gian</h2>
          <LineChart series={series} />
        </div>
        <div className="card">
          <h2 className="h2 mb-3">{todayTasks.length ? "Nhiệm vụ hôm nay" : "Task sắp tới"}</h2>
          <TaskList tasks={nextTasks} empty="Không có task nào cần làm. Tự luyện thêm nhé!" />
          <Link href="/roadmap" className="btn-secondary mt-4 w-full">Xem cả lộ trình</Link>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <h2 className="h2 mb-3">Task được giao gần đây</h2>
          <TaskList tasks={assignments.slice(-8).reverse()} empty="Chưa có task được giao." />
          {pendingAssign.length > 0 && <p className="mt-2 text-xs text-denim">Còn {pendingAssign.length} bài chưa làm.</p>}
        </div>
        <div className="card">
          <h2 className="h2 mb-3">Bảng xếp hạng lớp</h2>
          <ol className="space-y-2 text-sm">
            {board.slice(0, 6).map((b, i) => (
              <li key={b.id} className={`flex justify-between rounded-lg px-3 py-1.5 ${b.id === u.id ? "bg-powder font-semibold" : ""}`}>
                <span><span className="inline-flex items-center gap-2">{i < 3 ? <Trophy size={14} className={["text-warn", "text-denim", "text-ocean"][i]} /> : <span className="w-3.5 text-center text-xs">{i + 1}</span>}{b.name}</span></span><span>{b.xp} XP</span>
              </li>
            ))}
            {board.length === 0 && <li className="muted">Chưa có học sinh.</li>}
          </ol>
          <p className="mt-3 text-xs text-denim">XP = 10/bài làm + 5/ngày học + 2/từ đã thuộc</p>
        </div>
      </div>

      <div className="card">
        <div className="mb-3 flex items-center justify-between"><h2 className="h2">Nhận xét mới của giáo viên</h2>{stats.pending > 0 && <span className="badge bg-warn/20">{stats.pending} bài đang chờ chấm</span>}</div>
        {recentFeedback.length === 0 ? <p className="muted">Chưa có nhận xét.</p> : (
          <ul className="space-y-3">
            {recentFeedback.map((a) => (
              <li key={a.id} className="rounded-xl bg-cloud p-3">
                <Link href={`/results/${a.id}`} className="font-semibold hover:underline">{a.test?.title}</Link> <span className="badge ml-2">Band {fmtBand(a.band)}</span>
                <p className="mt-1 line-clamp-2 text-sm text-denim">{a.feedback}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
