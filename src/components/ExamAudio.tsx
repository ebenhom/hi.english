"use client";
import { useEffect, useRef, useState } from "react";
import { Play, Headphones, CheckCircle2 } from "lucide-react";

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/**
 * Audio chế độ thi: chỉ bấm nghe 1 lần, không tạm dừng, không tua, không nghe lại (như thi thật).
 * Đã nghe thì ghi nhớ theo `playedKey` trong phiên làm bài (đổi part hay tải lại trang vẫn tính).
 */
export default function ExamAudio({ src, playedKey }: { src: string; playedKey: string }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [state, setState] = useState<"idle" | "playing" | "done">("idle");
  const [t, setT] = useState(0);
  const [dur, setDur] = useState(0);
  useEffect(() => { if (sessionStorage.getItem(playedKey)) setState("done"); }, [playedKey]);
  useEffect(() => {
    const a = ref.current;
    if (!a) return;
    const up = () => { setT(a.currentTime); if (isFinite(a.duration)) setDur(a.duration); };
    const end = () => { setState("done"); sessionStorage.setItem(playedKey, "1"); };
    // chặn mọi cách tua (phím tắt, điều khiển trên điện thoại)
    let last = 0;
    const guard = () => { if (Math.abs(a.currentTime - last) > 1.5) a.currentTime = last; last = a.currentTime; };
    const noPause = () => { if (state === "playing" && !a.ended) a.play().catch(() => {}); };
    a.addEventListener("timeupdate", up); a.addEventListener("timeupdate", guard); a.addEventListener("ended", end); a.addEventListener("pause", noPause);
    return () => { a.removeEventListener("timeupdate", up); a.removeEventListener("timeupdate", guard); a.removeEventListener("ended", end); a.removeEventListener("pause", noPause); };
  }, [playedKey, state]);
  function start() {
    const a = ref.current; if (!a) return;
    sessionStorage.setItem(playedKey, "1"); // đã bấm nghe là tính 1 lần
    setState("playing");
    a.play().catch(() => setState("idle"));
  }
  return (
    <div className="space-y-2">
      <audio ref={ref} src={src} preload="auto" className="hidden" />
      <div className="flex items-center gap-3">
        {state === "idle" && <button type="button" onClick={start} className="btn"><Play size={16} />Bắt đầu nghe</button>}
        {state === "playing" && <span className="inline-flex items-center gap-2 font-semibold text-denim"><Headphones size={18} className="fx-bounce" />Đang phát...</span>}
        {state === "done" && <span className="inline-flex items-center gap-2 font-semibold text-ok"><CheckCircle2 size={18} />Đã nghe xong</span>}
        {dur > 0 && <span className="text-xs text-denim">{fmt(t)} / {fmt(dur)}</span>}
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-cloud"><div className="h-2 rounded-full bg-ocean transition-[width] duration-300" style={{ width: `${state === "done" ? 100 : dur ? (t / dur) * 100 : 0}%` }} /></div>
      <p className="text-xs text-denim">Chế độ thi: audio chỉ phát 1 lần, không tạm dừng hay tua được. Muốn tua, hãy làm ở chế độ Practice.</p>
    </div>
  );
}
