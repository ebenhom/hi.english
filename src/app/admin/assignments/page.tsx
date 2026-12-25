import Link from "next/link";
import { prisma } from "@/lib/db";
import { createAssignment, deleteAssignment } from "@/lib/actions/admin";
import { getAssignmentsFor } from "@/lib/stats";
import { fmtDate } from "@/lib/goals";
import AssignForm from "@/components/AssignForm";
import { KIND_LABEL } from "@/components/TaskList";

export const dynamic = "force-dynamic";

export default async function Assignments({ searchParams }: { searchParams: Promise<{ student?: string }> }) {
  const sp = await searchParams;
  const [tests, lessons, sets, testSets, students, list] = await Promise.all([
    prisma.test.findMany({ orderBy: { title: "asc" }, select: { id: true, title: true, skill: true } }),
    prisma.grammarLesson.findMany({ orderBy: { title: "asc" }, select: { id: true, title: true } }),
    prisma.vocabSet.findMany({ orderBy: { title: "asc" }, select: { id: true, title: true } }),
    prisma.testSet.findMany({ orderBy: { title: "asc" }, select: { id: true, title: true } }),
    prisma.user.findMany({ where: { role: "STUDENT" }, orderBy: { name: "asc" }, select: { id: true, name: true, email: true } }),
    prisma.assignment.findMany({
      where: sp.student ? { OR: [{ studentId: sp.student }, { studentId: null }] } : {},
      orderBy: [{ createdAt: "desc" }], take: 100, include: { student: { select: { name: true, email: true } } },
    }),
  ]);
  // trạng thái hoàn thành của từng học sinh
  const status: Record<string, string[]> = {};
  for (const s of students) {
    const a = await getAssignmentsFor(s.id);
    for (const x of a) if (x.done) (status[x.id] ??= []).push(s.name || s.email);
  }
  const now = new Date();
  return (
    <div className="space-y-5">
      <div>
        <h1 className="h1">Giao task (lộ trình)</h1>
        <p className="muted">Lộ trình của mỗi học sinh chính là các task bạn giao ở đây. Task tự hoàn thành khi học sinh làm xong: bài luyện và ngữ pháp khi nộp bài, bộ từ khi làm hết các dạng Luyện và Trò chơi của bộ, việc khác khi học sinh nộp bài làm (ghi chú, file hoặc link). Bạn vẫn có thể đánh dấu tay ở trang từng học sinh. Muốn tạo nhanh lộ trình mẫu 12 tuần, vào trang chi tiết từng học sinh.</p>
      </div>
      <AssignForm
        action={createAssignment}
        tests={tests.map((t) => ({ id: t.id, title: t.title, extra: t.skill }))}
        lessons={lessons} sets={sets} testSets={testSets}
        students={students.map((s) => ({ id: s.id, name: s.name || s.email }))}
      />
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-semibold">Lọc:</span>
        <Link href="/admin/assignments" className={`rounded-full px-3 py-1 ${!sp.student ? "bg-midnight text-white" : "bg-white ring-1 ring-powder"}`}>Tất cả</Link>
        {students.map((s) => <Link key={s.id} href={`/admin/assignments?student=${s.id}`} className={`rounded-full px-3 py-1 ${sp.student === s.id ? "bg-midnight text-white" : "bg-white ring-1 ring-powder"}`}>{s.name || s.email}</Link>)}
      </div>
      <div className="card overflow-x-auto">
        <table className="table">
          <thead><tr><th>Task</th><th>Giao cho</th><th>Bắt đầu</th><th>Hạn</th><th>Đã xong</th><th></th></tr></thead>
          <tbody>
            {list.map((a) => {
              const doneBy = status[a.id] ?? [];
              const late = a.dueAt && a.dueAt < now && (a.studentId ? doneBy.length === 0 : doneBy.length < students.length);
              return (
                <tr key={a.id}>
                  <td><span className="badge mr-1">{KIND_LABEL[a.kind] ?? a.kind}</span>{a.title}{a.note && <div className="line-clamp-2 whitespace-pre-line text-xs text-denim">{a.note}</div>}{a.link && <a href={a.link} target="_blank" rel="noreferrer" className="link text-xs">{a.link}</a>}</td>
                  <td>{a.student ? a.student.name || a.student.email : "Tất cả học sinh"}</td>
                  <td className="text-xs">{a.startAt ? fmtDate(a.startAt) : "–"}</td>
                  <td className={`text-xs ${late ? "font-semibold text-bad" : ""}`}>{a.dueAt ? fmtDate(a.dueAt) : "–"}</td>
                  <td className="text-xs">{doneBy.join(", ") || "Chưa ai"}</td>
                  <td><form action={deleteAssignment.bind(null, a.id)}><button className="text-xs text-bad hover:underline">Xóa</button></form></td>
                </tr>
              );
            })}
            {list.length === 0 && <tr><td colSpan={6} className="muted">Chưa có task.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
