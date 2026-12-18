import { prisma } from "@/lib/db";
import { loadSampleData, addCommentTemplate, deleteCommentTemplate } from "@/lib/actions/admin";
import { googleEnabled } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function Settings({ searchParams }: { searchParams: Promise<{ seeded?: string }> }) {
  const sp = await searchParams;
  const templates = await prisma.commentTemplate.findMany({ orderBy: { createdAt: "asc" } });
  const cloud = !!(process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME && process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET);
  return (
    <div className="space-y-5">
      <h1 className="h1">Cài đặt</h1>
      <div className="card space-y-2">
        <h2 className="h2">Trạng thái kết nối</h2>
        <p className="text-sm">Database: <b className="text-ok">✓ đã kết nối</b>{process.env.LOCAL_DEMO === "1" ? " (database chạy thử trên máy)" : ""}</p>
        <p className="text-sm">Đăng nhập Google: {googleEnabled ? <b className="text-ok">✓ đã bật</b> : <b className="text-warn">chưa cấu hình (chỉ có email + mật khẩu)</b>}</p>
        <p className="text-sm">Gửi email nhắc học: {process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD ? <b className="text-ok">✓ đã bật</b> : <b className="text-warn">chưa cấu hình (email chỉ được lưu lại để xem)</b>}</p>
        <p className="text-sm">Cloudinary (lưu audio/ảnh): {cloud ? <b className="text-ok">✓ đã bật</b> : <b className="text-warn">chưa cấu hình (ghi âm lưu trong database)</b>}</p>
      </div>
      <form action={loadSampleData} className="card space-y-2">
        <h2 className="h2">Dữ liệu mẫu</h2>
        <p className="text-sm text-denim">Nạp 3 bộ từ vựng, 2 bài ngữ pháp, 4 bài luyện chung và 6 bài IELTS (đủ Reading, Listening, Writing, Speaking) cùng nhận xét mẫu. Bấm nhiều lần không bị trùng.</p>
        {sp.seeded && <p className="text-sm font-semibold text-ok">✓ Đã nạp dữ liệu mẫu</p>}
        <button className="btn">Nạp dữ liệu mẫu</button>
      </form>
      <div className="card space-y-3">
        <h2 className="h2">Thư viện nhận xét mẫu</h2>
        <form action={addCommentTemplate} className="flex gap-2"><input name="text" className="input" placeholder="Câu nhận xét hay dùng..." required /><button className="btn">Thêm</button></form>
        <ul className="space-y-1 text-sm">
          {templates.map((t) => (
            <li key={t.id} className="flex items-center justify-between rounded-lg bg-cloud px-3 py-1.5">{t.text}<form action={deleteCommentTemplate.bind(null, t.id)}><button className="text-xs text-bad">Xóa</button></form></li>
          ))}
        </ul>
      </div>
    </div>
  );
}
