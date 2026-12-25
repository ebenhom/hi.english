"use client";
import { useEffect, useState } from "react";

/**
 * Hiệu ứng theo mùa, rất nhẹ, đổi quanh năm:
 * tuyết (Giáng sinh – đầu năm), hoa mai/đào (Tết), hoa anh đào (mùa xuân), bong bóng (mùa hè), lá phong (mùa thu).
 * Có nút tắt/bật ở chân trang.
 */
type Season = { icons: string[]; label: string; color?: string };
function season(d = new Date()): Season {
  const m = d.getMonth() + 1, day = d.getDate();
  if (m === 12 || (m === 1 && day <= 15)) return { icons: ["❄", "❅", "❆"], label: "tuyết rơi", color: "#8FB6D8" };
  if (m === 1 || (m === 2 && day <= 20)) return { icons: ["🌼", "🌸"], label: "hoa mai, hoa đào" };
  if (m <= 4) return { icons: ["🌸", "🌷", "🌿"], label: "hoa mùa xuân" };
  if (m <= 8) return { icons: ["🫧", "☀️", "🫧"], label: "bong bóng mùa hè" };
  return { icons: ["🍂", "🍁", "🍃"], label: "lá mùa thu" };
}

export default function SeasonFx() {
  const [on, setOn] = useState(false);
  const [s, setS] = useState<Season | null>(null);
  const [flakes, setFlakes] = useState<{ id: number; left: number; size: number; d: number; delay: number; sx: number; icon: string }[]>([]);
  useEffect(() => {
    const cur = season();
    setS(cur);
    setOn(localStorage.getItem("hi-season") !== "off");
    setFlakes(Array.from({ length: 18 }, (_, i) => ({
      id: i, left: Math.random() * 100, size: 12 + Math.random() * 12, d: 14 + Math.random() * 14, delay: -Math.random() * 24,
      sx: (Math.random() - 0.5) * 140, icon: cur.icons[i % cur.icons.length],
    })));
  }, []);
  if (!s) return null;
  return (
    <>
      {on && (
        <div aria-hidden>
          {flakes.map((f) => (
            <span key={f.id} className="season-flake" style={{ left: `${f.left}vw`, fontSize: f.size, color: s.color, ["--d" as any]: `${f.d}s`, ["--delay" as any]: `${f.delay}s`, ["--sx" as any]: `${f.sx}px` }}>{f.icon}</span>
          ))}
        </div>
      )}
      <button type="button" onClick={() => { const v = !on; setOn(v); localStorage.setItem("hi-season", v ? "on" : "off"); }} className="ml-2 underline-offset-2 hover:underline">
        {on ? `Tắt ${s.label}` : `Bật ${s.label}`} {s.icons[0]}
      </button>
    </>
  );
}
