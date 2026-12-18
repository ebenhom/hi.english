import { prisma } from "@/lib/db";
import { emailEnabled } from "@/lib/email";
import { sendRemindersNow, sendTestEmail } from "@/lib/actions/admin";

export const dynamic = "force-dynamic";

export default async function Emails({ searchParams }: { searchParams: Promise<{ sent?: string; test?: string; view?: string }> }) {
  const sp = await searchParams;
  const logs = await prisma.emailLog.findMany({ orderBy: { createdAt: "desc" }, take: 50 });
  const view = sp.view ? await prisma.emailLog.findUnique({ where: { id: sp.view } }) : null;
  const on = emailEnabled();
  const cron = Boolean(process.env.CRON_SECRET);
  return (
    <div className="space-y-5">
      <h1 className="h1">Email nhắc học</h1>
      <div className="card space-y-2 text-sm">
        <p>Gửi email: {on ? <b className="text-ok">đã bật (Gmail)</b> : <b className="text-warn">chưa cấu hình. Email chỉ được lưu lại ở danh sách dưới để bạn xem thử nội dung.</b>}</p>
        <p>Nhắc tự động mỗi ngày lúc khoảng 19h: {cron ? <b className="text-ok">đã bật</b> : <b className="text-warn">chưa bật (cần CRON_SECRET khi đưa lên Vercel)</b>}</p>
        <p className="text-denim">Web tự gửi email khi: (1) học sinh chưa học trong ngày, (2) giáo viên giao bài mới và tích &quot;Gửi email&quot;, (3) bài Writing/Speaking được chấm. Học sinh có thể tắt nhận email trong Hồ sơ.</p>
      </div>
      {sp.sent && <p className="rounded-lg bg-ok/10 p-3 text-sm text-ok">Đã tạo {sp.sent} email nhắc học.</p>}
      {sp.test && <p className="rounded-lg bg-ok/10 p-3 text-sm text-ok">Đã gửi email thử. Kiểm tra hộp thư (và mục Spam).</p>}
      <div className="flex flex-wrap gap-3">
        <form action={sendRemindersNow} className="card flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="all" /> Gửi cho cả học sinh đã học hôm nay</label>
          <button className="btn">Gửi nhắc học ngay</button>
        </form>
        <form action={sendTestEmail} className="card flex items-center"><button className="btn-secondary">Gửi email thử cho tôi</button></form>
      </div>
      {view && (
        <div className="card">
          <p className="mb-2 text-sm"><b>Tới:</b> {view.to} · <b>Tiêu đề:</b> {view.subject}</p>
          <div className="overflow-hidden rounded-xl ring-1 ring-powder" dangerouslySetInnerHTML={{ __html: view.html }} />
        </div>
      )}
      <div className="card overflow-x-auto">
        <h2 className="h2 mb-3">Email gần đây</h2>
        <table className="table">
          <thead><tr><th>Thời gian</th><th>Tới</th><th>Tiêu đề</th><th>Trạng thái</th><th></th></tr></thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id}>
                <td className="whitespace-nowrap">{l.createdAt.toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}</td>
                <td>{l.to}</td>
                <td>{l.subject}</td>
                <td>{l.status === "SENT" ? <span className="badge bg-ok/15 text-ok">Đã gửi</span> : l.status === "LOGGED" ? <span className="badge">Chỉ lưu (chưa cấu hình)</span> : <span className="badge bg-bad/15 text-bad" title={l.error ?? ""}>Lỗi</span>}</td>
                <td><a href={`/admin/emails?view=${l.id}`} className="link text-xs">Xem</a></td>
              </tr>
            ))}
            {logs.length === 0 && <tr><td colSpan={5} className="muted">Chưa có email nào.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
