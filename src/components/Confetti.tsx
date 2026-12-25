"use client";
import { useEffect, useState } from "react";

const COLORS = ["#25395F", "#5F86A6", "#8FB6D8", "#CFE3F1", "#F2B544", "#3FA772", "#E5707A"];

/** Pháo giấy khi làm bài tốt. Đổi `fire` (vd số lần nộp) để bắn lại. */
export default function Confetti({ fire }: { fire: number | false }) {
  const [pieces, setPieces] = useState<{ id: number; left: number; color: string; dx: number; rot: number; dur: number; delay: number }[]>([]);
  useEffect(() => {
    if (!fire) return;
    const n = 70;
    setPieces(Array.from({ length: n }, (_, i) => ({
      id: Date.now() + i, left: Math.random() * 100, color: COLORS[i % COLORS.length],
      dx: (Math.random() - 0.5) * 240, rot: (Math.random() - 0.5) * 1080, dur: 1.8 + Math.random() * 1.4, delay: Math.random() * 0.4,
    })));
    const t = setTimeout(() => setPieces([]), 3800);
    return () => clearTimeout(t);
  }, [fire]);
  if (!pieces.length) return null;
  return (
    <div aria-hidden>
      {pieces.map((p) => (
        <span key={p.id} className="confetti-piece" style={{ left: `${p.left}vw`, background: p.color, animationDelay: `${p.delay}s`, ["--dx" as any]: `${p.dx}px`, ["--rot" as any]: `${p.rot}deg`, ["--dur" as any]: `${p.dur}s` }} />
      ))}
    </div>
  );
}
