import Link from "next/link";
import { Lock } from "lucide-react";
import { getSessionUser } from "@/lib/session";

/** Hiện khi nội dung chỉ dành cho học sinh */
export default async function StudentsOnly() {
  const u = await getSessionUser();
  return (
    <div className="card mx-auto max-w-md text-center">
      <Lock className="mx-auto text-denim" size={28} />
      <h1 className="h2 mt-2">Nội dung này chỉ dành cho học sinh</h1>
      <p className="muted mt-2">{u ? "Hãy nhắn giáo viên để được thêm vào danh sách học sinh." : "Hãy đăng nhập bằng tài khoản học sinh."}</p>
      {!u && <Link href="/login" className="btn mt-4">Đăng nhập</Link>}
    </div>
  );
}
