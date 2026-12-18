import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { isRoot, ROOT_ADMIN_EMAIL } from "@/lib/config";
import { createStudent, bulkCreateStudents, resetPassword, setRole, addAdminEmail, deleteUser } from "@/lib/actions/admin";
import ConfirmButton from "@/components/ConfirmButton";

export const dynamic = "force-dynamic";

export default async function Users() {
  const me = await requireAdmin();
  const root = isRoot(me.email);
  const users = await prisma.user.findMany({ orderBy: [{ role: "asc" }, { createdAt: "asc" }] });
  return (
    <div className="space-y-5">
      <div>
        <h1 className="h1">Người dùng và vai trò</h1>
        <p className="muted">Người tự đăng ký là <b>người dùng thường</b>: chỉ dùng được nội dung công khai. Chuyển họ thành <b>học sinh</b> để xem nội dung “chỉ học sinh”, nhận task lộ trình và email nhắc học.</p>
      </div>
      {root ? (
        <form action={addAdminEmail} className="card flex flex-wrap items-end gap-3">
          <div className="flex-1"><label className="label">Thêm admin bằng email (chỉ admin gốc)</label><input name="email" type="email" className="input" placeholder="giaovien@gmail.com" required /></div>
          <button className="btn">Cấp quyền admin</button>
          <p className="w-full text-xs text-denim">Người đó đăng nhập bằng Google với email này, hoặc bấm Đăng ký với đúng email để tự đặt mật khẩu.</p>
        </form>
      ) : (
        <p className="card text-sm text-denim">Chỉ admin gốc ({ROOT_ADMIN_EMAIL}) mới thêm/bớt được admin khác.</p>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        <form action={createStudent} className="card space-y-2">
          <h2 className="h2">Tạo tài khoản học sinh</h2>
          <input name="name" className="input" placeholder="Họ tên" />
          <input name="email" type="email" className="input" placeholder="Email" required />
          <input name="password" className="input" placeholder="Mật khẩu" />
          <button className="btn">Tạo</button>
        </form>
        <form action={bulkCreateStudents} className="card space-y-2">
          <h2 className="h2">Tạo hàng loạt</h2>
          <p className="text-xs text-denim">Mỗi dòng: email, họ tên, mật khẩu</p>
          <textarea name="list" rows={4} className="input font-mono text-xs" placeholder={"an@gmail.com, Nguyễn An, matkhau123\nbinh@gmail.com, Trần Bình, matkhau456"} />
          <button className="btn">Tạo tất cả</button>
        </form>
      </div>
      <div className="card overflow-x-auto">
        <table className="table">
          <thead><tr><th>Người dùng</th><th>Vai trò</th><th>Đăng nhập bằng</th><th>Đặt lại mật khẩu</th><th></th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.name || "–"}<div className="text-xs text-denim">{u.email}</div></td>
                <td>
                  {isRoot(u.email) ? <span className="badge bg-midnight text-white">Admin gốc</span> : u.role === "ADMIN" ? <span className="badge bg-denim text-white">Admin</span> : u.role === "STUDENT" ? <span className="badge bg-ok/15 text-ok">Học sinh</span> : <span className="badge">Người dùng thường</span>}
                  {u.role !== "ADMIN" && (
                    <form action={setRole.bind(null, u.id, u.role === "STUDENT" ? "USER" : "STUDENT")} className="mt-1"><button className="link text-xs">{u.role === "STUDENT" ? "→ Người dùng thường" : "→ Học sinh"}</button></form>
                  )}
                  {u.role === "STUDENT" && <a href={`/admin/students/${u.id}`} className="link ml-0 block text-xs">Xem lộ trình</a>}
                </td>
                <td className="text-xs">{u.passwordHash ? "Email + mật khẩu" : ""}{u.image ? (u.passwordHash ? ", Google" : "Google") : ""}{!u.passwordHash && !u.image ? "Chưa đăng nhập" : ""}</td>
                <td>
                  <form action={resetPassword.bind(null, u.id)} className="flex gap-1"><input name="password" className="input w-32 py-1 text-xs" placeholder="Mật khẩu mới" /><button className="btn-secondary btn-sm">Đặt</button></form>
                </td>
                <td className="whitespace-nowrap">
                  {root && !isRoot(u.email) && (
                    <div className="flex gap-2">
                      <form action={setRole.bind(null, u.id, u.role === "ADMIN" ? "STUDENT" : "ADMIN")}><button className="link text-xs">{u.role === "ADMIN" ? "Bỏ quyền admin" : "Cấp admin"}</button></form>
                      <form action={deleteUser.bind(null, u.id)}><ConfirmButton message={`Xóa tài khoản ${u.email} và toàn bộ bài làm?`}>Xóa</ConfirmButton></form>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
