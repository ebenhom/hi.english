"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Play, Pause, SkipBack, SkipForward, Square } from "lucide-react";
import { splitTranscript, assignVoices, prosody, type Accent } from "@/lib/tts";

/** Máy đọc transcript: nhiều giọng (nam/nữ) cho hội thoại, có thanh tua theo từng câu, đổi tốc độ */
/** exam: chế độ thi, chỉ nghe 1 lần từ đầu đến cuối, không tạm dừng/tua (ghi nhớ theo playedKey) */
export default function TtsPlayer({ text, defaultAccent = "en-GB", exam = false, playedKey }: { text: string; defaultAccent?: Accent; exam?: boolean; playedKey?: string }) {
  const segs = useMemo(() => splitTranscript(text), [text]);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(0.95);
  const [accent, setAccentRaw] = useState<Accent>(defaultAccent);
  useEffect(() => setAccentRaw(defaultAccent), [defaultAccent]);
  const setAccent = (a: Accent) => { setAccentRaw(a); stop(); };
  const run = useRef(0); // đổi số này để huỷ chuỗi đang đọc
  const [done, setDone] = useState(false);
  useEffect(() => { if (exam && playedKey && sessionStorage.getItem(playedKey)) setDone(true); }, [exam, playedKey]);
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => {
    if (!supported) return;
    const load = () => setVoices(window.speechSynthesis.getVoices());
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => { window.speechSynthesis.removeEventListener("voiceschanged", load); window.speechSynthesis.cancel(); };
  }, [supported]);
  useEffect(() => { stop(); setIdx(0); }, [text]); // eslint-disable-line

  const vmap = useMemo(() => assignVoices(segs, voices, accent), [segs, voices, accent]);
  const speakers = Object.keys(vmap).filter((k) => k !== "_");

  function speakFrom(i: number, r = rate) {
    if (!supported) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const my = ++run.current;
    setPlaying(true);
    const next = (k: number) => {
      if (my !== run.current) return;
      if (k >= segs.length) { setPlaying(false); setIdx(0); if (exam) setDone(true); return; }
      setIdx(k);
      const s = segs[k];
      const u = new SpeechSynthesisUtterance(s.text);
      const v = vmap[s.speaker ?? "_"];
      const p = prosody(s.text);
      u.lang = v?.voice?.lang || accent; u.rate = r + p.rate; u.pitch = (v?.pitch ?? 1) + p.pitch;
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
  if (exam) return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        {done ? <span className="font-semibold text-ok">✓ Đã nghe xong</span>
          : playing ? <span className="font-semibold text-denim">Đang đọc... câu {idx + 1}/{segs.length}</span>
          : <button type="button" onClick={() => { if (playedKey) sessionStorage.setItem(playedKey, "1"); speakFrom(0); }} className="btn btn-sm"><Play size={14} />Bắt đầu nghe</button>}
        {!playing && !done && (
          <div className="inline-flex overflow-hidden rounded-lg text-xs ring-1 ring-powder">
            {(["en-GB", "en-US"] as const).map((a) => <button key={a} type="button" onClick={() => setAccent(a)} className={`px-2 py-1 ${accent === a ? "bg-midnight text-white" : "bg-white text-denim hover:bg-powder"}`}>{a === "en-GB" ? "UK" : "US"}</button>)}
          </div>
        )}
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-cloud"><div className="h-2 rounded-full bg-ocean transition-[width] duration-500" style={{ width: `${done ? 100 : segs.length ? (idx / segs.length) * 100 : 0}%` }} /></div>
      <p className="text-xs text-denim">Chế độ thi: chỉ nghe 1 lần, không tạm dừng hay tua được. Muốn tua, hãy làm ở chế độ Practice.</p>
    </div>
  );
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
        <div className="inline-flex overflow-hidden rounded-lg ring-1 ring-powder text-xs">
          {(["en-GB", "en-US"] as const).map((a) => <button key={a} type="button" onClick={() => setAccent(a)} className={`px-2 py-1 ${accent === a ? "bg-midnight text-white" : "bg-white text-denim hover:bg-powder"}`}>{a === "en-GB" ? "UK" : "US"}</button>)}
        </div>
        <span className="text-xs text-denim">Câu {idx + 1}/{segs.length}</span>
      </div>
      <input type="range" min={0} max={Math.max(0, segs.length - 1)} value={idx} onChange={(e) => seek(Number(e.target.value))} className="w-full accent-[#5F86A6]" aria-label="Tua" />
      {voices.length > 0 && !voices.some((v) => v.lang.replace("_", "-") === accent) && <p className="text-xs text-bad">Máy này chưa có giọng {accent === "en-GB" ? "UK" : "US"}, đang dùng giọng tiếng Anh khác.</p>}
      {speakers.length > 1 && (
        <p className="text-xs text-denim">Giọng đọc: {speakers.map((k) => `${k} (${vmap[k].voice?.name?.replace(/^(Microsoft|Google)\s*/, "") ?? "mặc định"}${vmap[k].pitch !== 1 ? (vmap[k].pitch > 1 ? ", cao" : ", trầm") : ""})`).join(" · ")}</p>
      )}
    </div>
  );
}
