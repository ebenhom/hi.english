"use client";
import { Menu as MenuIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function MobileMenu({ links, guest }: { links: [string, string][]; guest?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="lg:hidden">
      <button onClick={() => setOpen(!open)} className="rounded-lg border border-ocean px-3 py-1.5 text-sm" aria-label="Menu"><MenuIcon size={18} /></button>
      {open && (
        <div className="absolute left-0 right-0 top-full bg-midnight px-4 pb-4 shadow-lg">
          {links.map(([href, label]) => (
            <Link key={href} href={href} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 hover:bg-denim">{label}</Link>
          ))}
          {!guest && <Link href="/profile" onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 hover:bg-denim">Hồ sơ</Link>}
        </div>
      )}
    </div>
  );
}
