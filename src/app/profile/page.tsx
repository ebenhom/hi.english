import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { updateProfile, changePassword } from "@/lib/actions/student";
import { ROLE_LABEL } from "@/lib/access";

export const dynamic = "force-dynamic";

export default async function Profile() {
  const u = await requireUser();
  const me = await prisma.user.findUnique({ where: { id: u.id } });
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <h1 className="h1">Hồ sơ</h1>
      <form action={updateProfile} className="card space-y-3">
        <div><label className="label">Email</label><input className="input bg-cloud" value={me?.email} disabled /></div>
        <div><label className="label">Họ tên</label><input name="name" className="input" defaultValue={me?.name ?? ""} /></div>
        <p className="text-sm text-denim">Band, ngày bắt đầu và ngày thi: chỉnh trong <a className="link" href="/goals">Mục tiêu</a>. Vai trò: <b>{ROLE_LABEL[me?.role ?? "USER"]}</b></p>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="emailReminders" defaultChecked={me?.emailReminders ?? true} /> Nhận email nhắc học, báo bài mới và bài đã chấm</label>
        <button className="btn">Lưu</button>
      </form>
      <form action={changePassword} className="card space-y-3">
        <h2 className="h2">{me?.passwordHash ? "Đổi mật khẩu" : "Đặt mật khẩu (để đăng nhập bằng email)"}</h2>
        <input name="password" type="password" className="input" placeholder="Mật khẩu mới" required />
        <button className="btn-secondary">Cập nhật mật khẩu</button>
      </form>
    </div>
  );
}
