import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getStudentStats, SKILLS, SKILL_LABEL, SKILL_COLOR } from "@/lib/stats";
import { fmtBand } from "@/lib/band";
import { updateStudentBands, setRole, generateRoadmap, clearStudentTasks, createAssignment } from "@/lib/actions/admin";
import { getAssignmentsFor } from "@/lib/stats";
import { getExamInfo, fmtDate } from "@/lib/goals";
import { ROLE_LABEL } from "@/lib/access";
import ExamBanner from "@/components/ExamBanner";
import TaskList from "@/components/TaskList";
import AssignForm from "@/components/AssignForm";
import ConfirmButton from "@/components/ConfirmButton";
import LineChart from "@/components/LineChart";
import StatCard from "@/components/StatCard";

export const dynamic = "force-dynamic";

const iso = (d?: Date | null) => (d ? new Date(d.getTime() + 7 * 3600 * 1000).toISOString().slice(0, 10) : "");

export default async function StudentDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ roadmap?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const s = await prisma.user.findUnique({ where: { id } });
  if (!s) notFound();
  const st = await getStudentStats(id);
  const attempts = await prisma.attempt.findMany({ where: { userId: id }, orderBy: { createdAt: "desc" }, take: 100, include: { test: { select: { title: true, questionType: true } }, grammarLesson: { select: { title: true } } } });
  // Tỉ lệ đúng theo dạng câu hỏi (Reading/Listening)
  const byType: Record<string, { s: number; t: number }> = {};
  for (const a of attempts) if (a.total && a.test?.questionType) { const k = a.test.questionType; byType[k] ??= { s: 0, t: 0 }; byType[k].s += a.score!; byType[k].t += a.total; }
  const types = Object.entries(byType).map(([k, v]) => ({ k, pct: Math.round((v.s / v.t) * 100) })).sort((a, b) => a.pct - b.pct);
  const [tasks, info, tests, lessons, sets, testSets] = await Promise.all([
    getAssignmentsFor(id), getExamInfo(s),
    prisma.test.findMany({ orderBy: { title: "asc" }, select: { id: true, title: true, skill: true } }),
    prisma.grammarLesson.findMany({ orderBy: { title: "asc" }, select: { id: true, title: true } }),
    prisma.vocabSet.findMany({ orderBy: { title: "asc" }, select: { id: true, title: true } }),
    prisma.testSet.findMany({ orderBy: { title: "asc" }, select: { id: true, title: true } }),
  ]);
  const own = tasks.filter((t) => t.studentId === id);
  const mistakeList = await prisma.mistake.findMany({ where: { userId: id, resolved: false }, orderBy: { createdAt: "desc" }, take: 500 });
  const mistakes = mistakeList.length;
  const mistakeGroups = [...mistakeList.reduce((m, x) => m.set(x.source, [...(m.get(x.source) ?? []), x]), new Map<string, typeof mistakeList>()).entries()];
  const t0 = st.attempts[0]?.createdAt.getTime() ?? 0;
  const series = SKILLS.map((k) => ({ name: SKILL_LABEL[k], color: SKILL_COLOR[k], points: st.attempts.filter((a) => a.skill === k).map((a) => ({ x: (a.createdAt.getTime() - t0) / 86400000, y: a.band!, label: a.test?.title })) })).filter((x) => x.points.length);

  return (
    <div className="space-y-5">
      <Link href="/admin" className="link text-sm">← Dashboard lớp</Link>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="h1">{s.name || s.email}</h1><p className="muted">{s.email} · tham gia {fmtDate(s.createdAt)} · <b>{ROLE_LABEL[s.role]}</b></p>
          {s.role !== "ADMIN" && (
            <form action={setRole.bind(null, s.id, s.role === "STUDENT" ? "USER" : "STUDENT")} className="mt-1">
              <button className="link text-sm">{s.role === "STUDENT" ? "Chuyển về người dùng thường" : "Chuyển thành học sinh"}</button>
            </form>
          )}
        </div>
        <a href={`/api/export/${s.id}`} className="btn-secondary">⬇ Xuất báo cáo CSV (Excel)</a>
      </div>
      {sp.roadmap && <p className="rounded-lg bg-ok/10 p-3 text-sm text-ok">Đã tạo {sp.roadmap} task theo lộ trình mẫu.</p>}
      {info && <ExamBanner info={info} compact />}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard dark label="Overall TB" value={fmtBand(st.overall)} sub={`3 lần gần nhất: ${fmtBand(st.overallLast3)}`} />
        <StatCard label="Chuỗi ngày học" value={st.streak} sub={`Tổng ${st.totalDays} ngày`} />
        <StatCard label="Từ đã thuộc" value={st.learned} />
        <StatCard label="Lỗi sai chưa xử lý" value={mistakes} />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card lg:col-span-2"><h2 className="h2 mb-3">Band theo thời gian</h2><LineChart series={series} /></div>
        <div className="space-y-4">
          <form action={updateStudentBands.bind(null, s.id)} className="card space-y-2">
            <h2 className="h2">Mục tiêu và ngày thi</h2>
            <div className="grid grid-cols-2 gap-2">
              <div><label className="label">Band hiện tại</label><input name="startBand" type="number" step="0.5" className="input" defaultValue={s.startBand ?? ""} /></div>
              <div><label className="label">Band mục tiêu</label><input name="targetBand" type="number" step="0.5" className="input" defaultValue={s.targetBand ?? ""} /></div>
              <div><label className="label">Ngày bắt đầu</label><input name="roadmapStart" type="date" className="input" defaultValue={iso(s.roadmapStart)} /></div>
              <div><label className="label">Ngày thi</label><input name="examDate" type="date" className="input" defaultValue={iso(s.examDate)} /></div>
            </div>
            <button className="btn btn-sm">Lưu</button>
          </form>
          <div className="card">
            <h2 className="h2 mb-2">Dạng câu hỏi hay sai</h2>
            {types.length === 0 ? <p className="muted">Chưa có dữ liệu.</p> : types.map((t) => (
              <div key={t.k} className="mb-2 text-sm"><div className="flex justify-between"><span>{t.k}</span><b>{t.pct}%</b></div><div className="h-2 rounded-full bg-cloud"><div className={`h-2 rounded-full ${t.pct < 60 ? "bg-bad" : t.pct < 80 ? "bg-warn" : "bg-ok"}`} style={{ width: `${t.pct}%` }} /></div></div>
            ))}
          </div>
        </div>
      </div>
      <div className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="h2">Lộ trình (task đã giao) · {tasks.filter((t) => t.done).length}/{tasks.length} xong</h2>
          <form action={generateRoadmap.bind(null, s.id)} className="flex flex-wrap items-end gap-2">
            <div><label className="label">Bắt đầu</label><input name="start" type="date" className="input" defaultValue={iso(s.roadmapStart) || iso(new Date())} /></div>
            <div><label className="label">Số tuần</label><input name="weeks" type="number" min={1} max={12} defaultValue={12} className="input w-20" /></div>
            <button className="btn-secondary">Tạo lộ trình mẫu (mỗi ngày 1 task)</button>
          </form>
        </div>
        <details className="card">
          <summary className="cursor-pointer font-semibold">+ Giao task riêng cho học sinh này</summary>
          <div className="mt-3">
            <AssignForm action={createAssignment} fixedStudent={s.id} tests={tests.map((t) => ({ id: t.id, title: t.title, extra: t.skill }))} lessons={lessons} sets={sets} testSets={testSets} students={[]} />
          </div>
        </details>
        <div className="card">
          <TaskList tasks={tasks} adminFor={s.id} empty="Chưa giao task nào. Giao từng task ở trên hoặc tạo nhanh lộ trình mẫu." />
          {own.length > 0 && (
            <form action={clearStudentTasks.bind(null, s.id)} className="mt-3 text-right">
              <ConfirmButton message={`Xóa toàn bộ ${own.length} task riêng của học sinh này?`}>Xóa toàn bộ task riêng</ConfirmButton>
            </form>
          )}
        </div>
      </div>
      <div className="card">
        <h2 className="h2 mb-1">Sổ lỗi sai của học sinh ({mistakes} lỗi chưa xử lý)</h2>
        <p className="mb-3 text-xs text-denim">Gom theo từng bài: từ vựng, ngữ pháp, bài luyện. Bấm vào bài để xem câu sai và câu học sinh đã trả lời.</p>
        {mistakeGroups.length === 0 ? <p className="muted">Không có lỗi sai nào.</p> : (
          <div className="space-y-2">
            {mistakeGroups.map(([src, ms]) => (
              <details key={src} className="rounded-xl ring-1 ring-powder">
                <summary className="flex cursor-pointer items-center justify-between gap-2 p-3 text-sm"><span className="font-semibold">{src}</span><span className="badge bg-bad/15 text-bad">{ms.length} lỗi</span></summary>
                <ul className="space-y-2 px-3 pb-3">
                  {ms.map((m) => (
                    <li key={m.id} className="rounded-lg bg-cloud p-2 text-sm">
                      <p className="font-semibold">{m.question}</p>
                      <p><span className="text-bad">Học sinh: {m.yourAnswer}</span> · <span className="text-ok">Đúng: {m.correctAnswer}</span> <span className="text-xs text-denim">· {m.createdAt.toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}</span></p>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        )}
      </div>
      <div className="card overflow-x-auto">
        <h2 className="h2 mb-3">Lịch sử bài làm</h2>
        <table className="table">
          <thead><tr><th>Ngày</th><th>Bài</th><th>Kỹ năng</th><th>Điểm</th><th>Câu sai</th><th>Band / điểm</th><th>Trạng thái</th></tr></thead>
          <tbody>
            {attempts.map((a) => (
              <tr key={a.id}>
                <td>{a.createdAt.toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}</td>
                <td><Link className="link" href={a.status === "SUBMITTED" ? `/admin/grading/${a.id}` : `/results/${a.id}`}>{a.test?.title ?? a.grammarLesson?.title ?? "–"}</Link></td>
                <td>{a.skill ? SKILL_LABEL[a.skill] : a.test ? "Bài tập" : "Ngữ pháp"}</td>
                <td>{a.total ? `${a.score}/${a.total}` : "–"}</td>
                <td>{a.total ? (a.total - (a.score ?? 0) > 0 ? <Link href={`/results/${a.id}?wrong=1`} className="font-semibold text-bad hover:underline">{a.total - (a.score ?? 0)} câu · xem</Link> : <span className="text-ok">0</span>) : "–"}</td>
                <td className="font-semibold">{a.band != null ? fmtBand(a.band) : a.grade != null ? `${a.grade}/10` : "–"}</td>
                <td>{a.status === "SUBMITTED" ? <Link href={`/admin/grading/${a.id}`} className="badge bg-warn/20">Chấm ngay</Link> : <span className="badge bg-ok/15 text-ok">Đã chấm</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
