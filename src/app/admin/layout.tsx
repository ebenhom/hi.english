import { LayoutDashboard, ClipboardCheck, Pin, BookOpen, PenLine, Target, Mail, Users, Settings, Layers } from "lucide-react";
import Link from "next/link";
import { requireAdmin } from "@/lib/session";
import { isRoot } from "@/lib/config";

const LINKS = [
  ["/admin", "Dashboard lớp", LayoutDashboard],
  ["/admin/grading", "Chấm bài", ClipboardCheck],
  ["/admin/assignments", "Giao bài", Pin],
  ["/admin/vocab", "Bộ từ vựng", BookOpen],
  ["/admin/grammar", "Ngữ pháp", PenLine],
  ["/admin/tests", "Đề & bài luyện", Target],
  ["/admin/sets", "Bộ đề 4 kỹ năng", Layers],
  ["/admin/emails", "Email nhắc học", Mail],
  ["/admin/users", "Tài khoản & admin", Users],
  ["/admin/settings", "Cài đặt", Settings],
] as const;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const u = await requireAdmin();
  return (
    <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
      <aside className="h-fit rounded-2xl bg-midnight p-3 text-white lg:sticky lg:top-20">
        <div className="px-3 pb-2 pt-1 text-xs uppercase tracking-wide text-ocean">Quản trị {isRoot(u.email) && "· Admin gốc"}</div>
        <nav className="flex gap-1 overflow-x-auto lg:flex-col">
          {LINKS.map(([href, label, Icon]) => (
            <Link key={href} href={href} className="flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm hover:bg-denim"><Icon size={16} className="text-ocean" />{label}</Link>
          ))}
        </nav>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
