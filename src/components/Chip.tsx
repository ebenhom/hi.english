import Link from "next/link";

/** Nút lọc dạng viên thuốc (chủ đề, level, nhãn...) */
export default function Chip({ href, active, children }: { href: string; active?: boolean; children: React.ReactNode }) {
  return <Link href={href} scroll={false} className={`chip ${active ? "chip-on" : ""}`}>{children}</Link>;
}
