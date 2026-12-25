// Âm thanh hiệu ứng tạo bằng Web Audio (không cần file mp3, không tốn dung lượng)
let ctx: AudioContext | null = null;
const KEY = "hi-sfx-muted";

export function isMuted() {
  return typeof window !== "undefined" && localStorage.getItem(KEY) === "1";
}
export function setMuted(m: boolean) {
  localStorage.setItem(KEY, m ? "1" : "0");
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = "sine", vol = 0.18, slideTo?: number) {
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, ctx.currentTime + start);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + start + dur);
  g.gain.setValueAtTime(0.0001, ctx.currentTime + start);
  g.gain.exponentialRampToValueAtTime(vol, ctx.currentTime + start + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
  o.connect(g).connect(ctx.destination);
  o.start(ctx.currentTime + start);
  o.stop(ctx.currentTime + start + dur + 0.05);
}

export type Sfx = "correct" | "wrong" | "flip" | "click" | "finish" | "match" | "tick";

export function sfx(kind: Sfx) {
  if (typeof window === "undefined" || isMuted()) return;
  try {
    ctx ??= new (window.AudioContext || (window as any).webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    switch (kind) {
      case "correct": tone(660, 0, 0.12, "sine"); tone(990, 0.09, 0.2, "sine"); break;
      case "wrong": tone(220, 0, 0.22, "triangle", 0.2, 150); break;
      case "flip": tone(420, 0, 0.08, "sine", 0.08, 700); break;
      case "click": tone(800, 0, 0.04, "square", 0.04); break;
      case "match": tone(523, 0, 0.1); tone(784, 0.07, 0.16); break;
      case "tick": tone(1200, 0, 0.03, "square", 0.03); break;
      case "finish": [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.22, "triangle", 0.16)); break;
    }
  } catch { /* trình duyệt chặn âm thanh: bỏ qua */ }
}
