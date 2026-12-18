"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Play, Pause, SkipBack, SkipForward, Square } from "lucide-react";
import { splitTranscript, assignVoices } from "@/lib/tts";

/** Máy đọc transcript: nhiều giọng (nam/nữ) cho hội thoại, có thanh tua theo từng câu, đổi tốc độ */
export default function TtsPlayer({ text }: { text: string }) {
  const segs = useMemo(() => splitTranscript(text), [text]);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(0.95);
  const run = useRef(0); // đổi số này để huỷ chuỗi đang đọc
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => {
    if (!supported) return;
    const load = () => setVoices(window.speechSynthesis.getVoices());
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => { window.speechSynthesis.removeEventListener("voiceschanged", load); window.speechSynthesis.cancel(); };
  }, [supported]);
  useEffect(() => { stop(); setIdx(0); }, [text]); // eslint-disable-line

  const vmap = useMemo(() => assignVoices(segs, voices), [segs, voices]);
  const speakers = Object.keys(vmap).filter((k) => k !== "_");

  function speakFrom(i: number, r = rate) {
    if (!supported) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const my = ++run.current;
    setPlaying(true);
    const next = (k: number) => {
      if (my !== run.current) return;
      if (k >= segs.length) { setPlaying(false); setIdx(0); return; }
      setIdx(k);
      const s = segs[k];
      const u = new SpeechSynthesisUtterance(s.text);
      const v = vmap[s.speaker ?? "_"];
      u.lang = v?.voice?.lang || "en-GB"; u.rate = r; u.pitch = v?.pitch ?? 1;
      if (v?.voice) u.voice = v.voice;
      u.onend = () => setTimeout(() => next(k + 1), 250);
      u.onerror = () => { if (my === run.current) setPlaying(false); };
      synth.speak(u);
    };
    next(i);
  }
  function stop() { run.current++; if (supported) window.speechSynthesis.cancel(); setPlaying(false); }
  function seek(i: number) { const k = Math.max(0, Math.min(segs.length - 1, i)); setIdx(k); if (playing) speakFrom(k); }

  if (!supported) return <p className="text-sm text-bad">Trình duyệt này không hỗ trợ máy đọc. Hãy dùng Chrome hoặc Edge.</p>;
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => seek(idx - 1)} className="btn-secondary btn-sm" title="Câu trước"><SkipBack size={14} /></button>
        {playing
          ? <button type="button" onClick={stop} className="btn btn-sm"><Pause size={14} />Tạm dừng</button>
          : <button type="button" onClick={() => speakFrom(idx)} className="btn btn-sm"><Play size={14} />{idx > 0 ? "Nghe tiếp" : "Nghe"}</button>}
        <button type="button" onClick={() => seek(idx + 1)} className="btn-secondary btn-sm" title="Câu sau"><SkipForward size={14} /></button>
        <button type="button" onClick={() => { stop(); setIdx(0); }} className="btn-secondary btn-sm" title="Về đầu"><Square size={13} /></button>
        <select value={rate} onChange={(e) => { const r = Number(e.target.value); setRate(r); if (playing) speakFrom(idx, r); }} className="input w-auto py-1 text-xs">
          {[0.75, 0.85, 0.95, 1.05, 1.2].map((r) => <option key={r} value={r}>Tốc độ {r}x</option>)}
        </select>
        <span className="text-xs text-denim">Câu {idx + 1}/{segs.length}</span>
      </div>
      <input type="range" min={0} max={Math.max(0, segs.length - 1)} value={idx} onChange={(e) => seek(Number(e.target.value))} className="w-full accent-[#5F86A6]" aria-label="Tua" />
      {speakers.length > 1 && (
        <p className="text-xs text-denim">Giọng đọc: {speakers.map((k) => `${k} (${vmap[k].voice?.name?.replace(/^(Microsoft|Google)\s*/, "") ?? "mặc định"}${vmap[k].pitch !== 1 ? (vmap[k].pitch > 1 ? ", cao" : ", trầm") : ""})`).join(" · ")}</p>
      )}
    </div>
  );
}
