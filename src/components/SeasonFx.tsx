"use client";
import { useEffect, useState } from "react";

/** Hiệu ứng theo mùa, rất nhẹ: tuyết rơi dịp Giáng sinh – năm mới, hoa mai dịp Tết. Có nút tắt ở chân trang. */
function season(d = new Date()) {
  const m = d.getMonth() + 1, day = d.getDate();
  if (m === 12 || (m === 1 && day <= 10)) return { icon: ["❄", "❅", "❆"], label: "tuyết rơi" };
  if ((m === 1 && day >= 25) || (m === 2 && day <= 20)) return { icon: ["🌼", "🌸"], label: "hoa mai" };
  return null;
}

export default function SeasonFx() {
  const [on, setOn] = useState(false);
  const [s, setS] = useState<ReturnType<typeof season>>(null);
  const [flakes, setFlakes] = useState<{ id: number; left: number; size: number; d: number; delay: number; sx: number; icon: string }[]>([]);
  useEffect(() => {
    const cur = season();
    setS(cur);
    if (!cur) return;
    setOn(localStorage.getItem("hi-season") !== "off");
    setFlakes(Array.from({ length: 16 }, (_, i) => ({
      id: i, left: Math.random() * 100, size: 10 + Math.random() * 12, d: 12 + Math.random() * 14, delay: -Math.random() * 20,
      sx: (Math.random() - 0.5) * 120, icon: cur.icon[i % cur.icon.length],
    })));
  }, []);
  if (!s) return null;
  return (
    <>
      {on && <div aria-hidden>{flakes.map((f) => <span key={f.id} className="snowflake" style={{ left: `${f.left}vw`, fontSize: f.size, ["--d" as any]: `${f.d}s`, ["--delay" as any]: `${f.delay}s`, ["--sx" as any]: `${f.sx}px` }}>{f.icon}</span>)}</div>}
      <button type="button" onClick={() => { const v = !on; setOn(v); localStorage.setItem("hi-season", v ? "on" : "off"); }} className="ml-2 underline-offset-2 hover:underline">
        {on ? `Tắt ${s.label}` : `Bật ${s.label}`} {s.icon[0]}
      </button>
    </>
  );
}
