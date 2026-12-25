import Link from "next/link";
import Image from "next/image";
import { signOut } from "@/auth";
import MobileMenu from "./MobileMenu";
import { getSessionUser } from "@/lib/session";

export default async function Nav() {
  const user = await getSessionUser();
  const studentLinks = [
    ["/dashboard", "Tổng quan"],
    ["/vocab", "Từ vựng"],
    ["/grammar", "Ngữ pháp"],
    ["/practice", "Luyện tập"],
    ["/roadmap", "Lộ trình"],
    ["/goals", "Mục tiêu"],
    ["/results", "Kết quả"],
    ["/mistakes", "Sổ lỗi sai"],
  ];
  const guestLinks = [["/vocab", "Từ vựng"], ["/grammar", "Ngữ pháp"], ["/practice", "Luyện tập"]];
  const links = user ? [...studentLinks, ...(user.role === "ADMIN" ? [["/admin", "Quản trị"]] : [])] : guestLinks;

  async function logout() {
    "use server";
    await signOut({ redirectTo: "/" });
  }

  return (
    <header className="sticky top-0 z-30 bg-midnight text-white shadow">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href={user ? "/dashboard" : "/"} className="fx-wiggle-hover-parent group flex items-center gap-2 text-lg font-bold">
          <Image src="/logo.png" alt="" width={36} height={36} className="rounded-lg transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110" />
          hi english!
        </Link>
        <nav className="hidden items-center gap-1 lg:flex">
          {links.map(([href, label]) => (
            <Link key={href} href={href} className={`rounded-lg px-3 py-1.5 text-sm hover:bg-denim ${href === "/admin" ? "bg-denim/60" : ""}`}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Link href="/profile" className="hidden text-sm text-powder hover:text-white sm:block">{user.name || user.email}</Link>
              <form action={logout}>
                <button className="rounded-lg border border-ocean px-3 py-1.5 text-sm hover:bg-denim">Đăng xuất</button>
              </form>
              <MobileMenu links={links as [string, string][]} />
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-lg px-3 py-1.5 text-sm hover:bg-denim">Đăng nhập</Link>
              <Link href="/register" className="rounded-lg bg-ocean px-3 py-1.5 text-sm font-semibold text-midnight hover:bg-powder">Đăng ký</Link>
              <MobileMenu links={links as [string, string][]} guest />
            </>
          )}
        </div>
      </div>
    </header>
  );
}
