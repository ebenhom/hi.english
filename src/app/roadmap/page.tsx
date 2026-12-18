import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { getAssignmentsFor } from "@/lib/stats";
import { getExamInfo, fmtDate } from "@/lib/goals";
import ExamBanner from "@/components/ExamBanner";
import TaskList from "@/components/TaskList";

export const dynamic = "force-dynamic";

const DAY = 86400000;
const vnDayKey = (d: Date) => new Date(d.getTime() + 7 * 3600 * 1000).toISOString().slice(0, 10);

export default async function Roadmap({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  const u = await requireUser();
  const sp = await searchParams;
  const me = await prisma.user.findUnique({ where: { id: u.id }, select: { id: true, roadmapStart: true, examDate: true } });
  const [tasks, info] = await Promise.all([getAssignmentsFor(u.id), me ? getExamInfo(me) : null]);
  const done = tasks.filter((t) => t.done).length;
  const showAll = sp.show === "all";
  const list = showAll ? tasks : tasks.filter((t) => !t.done || (t.dueAt && t.dueAt > new Date(Date.now() - 7 * DAY)));

  // nhóm theo tuần (tính từ ngày bắt đầu, hoặc theo ngày bắt đầu/hạn của task)
  const start = me?.roadmapStart ?? tasks.find((t) => t.startAt || t.dueAt)?.startAt ?? null;
  const groups = new Map<string, typeof tasks>();
  for (const t of list) {
    const d = t.startAt ?? t.dueAt;
    let key = "Không có ngày";
    if (d && start) {
      const w = Math.floor((d.getTime() - start.getTime()) / (7 * DAY)) + 1;
      key = w < 1 ? "Trước ngày bắt đầu" : `Tuần ${w}`;
    } else if (d) key = `Ngày ${vnDayKey(d)}`;
    groups.set(key, [...(groups.get(key) ?? []), t]);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="h1">Lộ trình của bạn</h1>
          <p className="muted">Lộ trình là các task giáo viên giao. Task tự đánh dấu xong khi bạn làm xong: bài luyện và ngữ pháp khi nộp bài, bộ từ khi học hết các từ, việc khác khi bạn bấm "Nộp bài" (ghi chú, file hoặc link).</p>
        </div>
        <Link href="/goals" className="btn-secondary">Mục tiêu và ngày thi</Link>
      </div>
      {info && <ExamBanner info={info} compact />}
      {tasks.length > 0 && (
        <div>
          <div className="mb-1 flex justify-between text-sm"><span>Đã hoàn thành {done}/{tasks.length} task{start ? ` · bắt đầu ${fmtDate(start)}` : ""}</span>
            <Link href={showAll ? "/roadmap" : "/roadmap?show=all"} className="link">{showAll ? "Ẩn task cũ đã xong" : "Xem tất cả"}</Link></div>
          <div className="h-3 rounded-full bg-white ring-1 ring-powder"><div className="h-3 rounded-full bg-ocean" style={{ width: `${(done / tasks.length) * 100}%` }} /></div>
        </div>
      )}
      {tasks.length === 0 ? (
        <div className="card text-center">
          <p className="muted">{u.role === "USER" ? "Bạn đang là người dùng thường, chưa có lộ trình riêng. Bạn vẫn dùng được toàn bộ bài luyện công khai." : "Giáo viên chưa giao task nào. Trong lúc chờ, bạn có thể tự luyện tập."}</p>
          <Link href="/practice" className="btn mt-3">Vào luyện tập</Link>
        </div>
      ) : [...groups.entries()].map(([k, ts]) => (
        <div key={k} className="card">
          <h2 className="h2 mb-2">{k} <span className="text-sm font-normal text-denim">· {ts.filter((t) => t.done).length}/{ts.length} xong</span></h2>
          <TaskList tasks={ts} />
        </div>
      ))}
    </div>
  );
}
