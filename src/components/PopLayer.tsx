"use client";
import { useEffect, useState } from "react";

type Pop = { id: number; text: string; x: number };

/** Gọi từ bất kỳ đâu: hiện chữ nhỏ bay lên rồi mờ dần, vd "+1 ⭐", "Combo x3 🔥" */
export function popText(text: string) {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("hi-pop", { detail: text }));
}

export default function PopLayer() {
  const [pops, setPops] = useState<Pop[]>([]);
  useEffect(() => {
    const on = (e: Event) => {
      const p = { id: Date.now() + Math.random(), text: (e as CustomEvent).detail as string, x: 42 + Math.random() * 16 };
      setPops((a) => [...a.slice(-4), p]);
      setTimeout(() => setPops((a) => a.filter((x) => x.id !== p.id)), 1300);
    };
    window.addEventListener("hi-pop", on);
    return () => window.removeEventListener("hi-pop", on);
  }, []);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-50">
      {pops.map((p) => <span key={p.id} className="fx-pop-text absolute top-[38%] text-2xl font-extrabold text-midnight drop-shadow" style={{ left: `${p.x}%` }}>{p.text}</span>)}
    </div>
  );
}
