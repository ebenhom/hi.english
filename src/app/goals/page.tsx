import Link from "next/link";
import { ClipboardCheck } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { saveGoals } from "@/lib/actions/student";
import { getExamInfo, MISSED_LIMIT, COUNTDOWN_DAYS } from "@/lib/goals";
import ExamBanner from "@/components/ExamBanner";

export const dynamic = "force-dynamic";

const BANDS = ["3.0", "3.5", "4.0", "4.5", "5.0", "5.5", "6.0", "6.5", "7.0", "7.5", "8.0", "8.5", "9.0"];
const iso = (d?: Date | null) => (d ? new Date(d.getTime() + 7 * 3600 * 1000).toISOString().slice(0, 10) : "");

export default async function Goals({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const u = await requireUser();
  const sp = await searchParams;
  const me = await prisma.user.findUnique({ where: { id: u.id } });
  if (!me) return null;
  const [info, placement] = await Promise.all([
    getExamInfo(me),
    prisma.test.findFirst({ where: { isPlacement: true, published: true }, orderBy: { createdAt: "asc" }, select: { id: true, title: true } }),
  ]);
  const placementAttempt = placement ? await prisma.attempt.findFirst({ where: { userId: u.id, testId: placement.id }, orderBy: { createdAt: "desc" } }) : null;

  async function save(fd: FormData) {
    "use server";
    await saveGoals(fd);
    const { redirect } = await import("next/navigation");
    redirect("/goals?saved=1");
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <h1 className="h1">Mục tiêu của bạn</h1>
        <p className="muted">Chọn band hiện tại, band mục tiêu, ngày bắt đầu và ngày thi. Hệ thống dùng các mốc này để theo dõi tiến độ và đếm ngược.</p>
      </div>
      {sp.saved && <p className="rounded-lg bg-ok/10 p-3 text-sm text-ok">Đã lưu mục tiêu.</p>}
      {info && <ExamBanner info={info} compact />}

      <form action={save} className="card space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Band hiện tại</label>
            <select name="startBand" className="input" defaultValue={me.startBand?.toFixed(1) ?? ""}>
              <option value="">Chưa biết</option>
              {BANDS.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Band mục tiêu</label>
            <select name="targetBand" className="input" defaultValue={me.targetBand?.toFixed(1) ?? "6.5"}>
              {BANDS.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Ngày bắt đầu học</label>
            <input type="date" name="roadmapStart" className="input" defaultValue={iso(me.roadmapStart) || iso(new Date())} />
          </div>
          <div>
            <label className="label">Ngày thi</label>
            <input type="date" name="examDate" className="input" defaultValue={iso(me.examDate)} />
          </div>
        </div>
        <button className="btn">Lưu mục tiêu</button>
      </form>

      <div className="card flex flex-wrap items-center gap-4">
        <ClipboardCheck size={28} className="text-denim" />
        <div className="flex-1 text-sm">
          <div className="font-semibold">Chưa biết band hiện tại?</div>
          {placement ? (
            <>Làm bài kiểm tra đầu vào <b>{placement.title}</b>, hệ thống sẽ ước tính band và bạn có thể bấm dùng kết quả đó làm band hiện tại.
              {placementAttempt && <div className="mt-1 text-denim">Lần làm gần nhất: {placementAttempt.score}/{placementAttempt.total} câu đúng.</div>}</>
          ) : <>Hiện chưa có bài kiểm tra đầu vào. Hãy nhờ giáo viên tạo một bài và bật “Bài kiểm tra đầu vào”.</>}
        </div>
        {placement && <Link href={`/practice/${placement.id}`} className="btn">Làm bài kiểm tra</Link>}
      </div>

      <div className="card text-sm text-denim">
        <h2 className="h2 mb-2 text-midnight">Ngày thi được tính thế nào?</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Giáo viên giao task theo lộ trình, mỗi task có hạn nộp.</li>
          <li>Trong một tháng, nếu số task đã quá hạn mà chưa hoàn thành <b>nhiều hơn {MISSED_LIMIT}</b>, ngày thi tự lùi <b>1 ngày</b>. Mỗi tháng như vậy lùi thêm 1 ngày.</li>
          <li>Từ {COUNTDOWN_DAYS} ngày trước ngày thi, trang Tổng quan hiện đồng hồ đếm ngược.</li>
        </ul>
      </div>
    </div>
  );
}
