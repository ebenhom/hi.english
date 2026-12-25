// Âm thanh hiệu ứng vui nhộn tạo bằng Web Audio (không cần file mp3, không tốn dung lượng)
let ctx: AudioContext | null = null;
const KEY = "hi-sfx-muted";

export function isMuted() {
  return typeof window !== "undefined" && localStorage.getItem(KEY) === "1";
}
export function setMuted(m: boolean) {
  localStorage.setItem(KEY, m ? "1" : "0");
}

type ToneOpt = { type?: OscillatorType; vol?: number; slideTo?: number; vibrato?: number };
function tone(freq: number, start: number, dur: number, o: ToneOpt = {}) {
  if (!ctx) return;
  const { type = "sine", vol = 0.16, slideTo, vibrato } = o;
  const t0 = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  if (vibrato) { // giọng "ư ư" kiểu hoạt hình
    const lfo = ctx.createOscillator(); const lg = ctx.createGain();
    lfo.frequency.value = vibrato; lg.gain.value = freq * 0.06;
    lfo.connect(lg).connect(osc.frequency); lfo.start(t0); lfo.stop(t0 + dur + 0.05);
  }
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}
/** tiếng "bụp" ngắn như bong bóng */
function pop(start = 0, vol = 0.2) {
  if (!ctx) return;
  tone(380, start, 0.07, { vol, slideTo: 1100 });
}
/** tiếng lấp lánh: vài nốt cao rải nhanh */
function sparkle(start = 0, base = 1568) {
  [1, 1.25, 1.5, 2].forEach((m, i) => tone(base * m, start + i * 0.045, 0.12, { type: "triangle", vol: 0.07 }));
}

export type Sfx = "correct" | "wrong" | "flip" | "click" | "finish" | "match" | "tick" | "combo" | "start";

export function sfx(kind: Sfx, level = 1) {
  if (typeof window === "undefined" || isMuted()) return;
  try {
    ctx ??= new (window.AudioContext || (window as any).webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    switch (kind) {
      case "correct": // "ting ting" như nhặt xu
        tone(988, 0, 0.08, { type: "square", vol: 0.07 }); tone(1319, 0.07, 0.22, { type: "square", vol: 0.07 }); sparkle(0.12, 2093); break;
      case "wrong": // "oáp oáp" kiểu hoạt hình
        tone(330, 0, 0.22, { type: "sawtooth", vol: 0.06, slideTo: 260, vibrato: 9 }); tone(250, 0.22, 0.35, { type: "sawtooth", vol: 0.06, slideTo: 170, vibrato: 7 }); break;
      case "flip": pop(0, 0.14); break;
      case "click": tone(1200, 0, 0.035, { type: "triangle", vol: 0.06, slideTo: 1600 }); break;
      case "tick": tone(1800, 0, 0.025, { type: "square", vol: 0.025 }); break;
      case "match": pop(0, 0.12); tone(784, 0.04, 0.1, { type: "triangle" }); tone(1175, 0.1, 0.18, { type: "triangle" }); break;
      case "combo": { // càng nhiều câu đúng liên tiếp, nốt càng cao
        const base = 523 * Math.pow(2, Math.min(level - 3, 8) / 12);
        [1, 1.26, 1.5, 2].forEach((m, i) => tone(base * m, i * 0.06, 0.14, { type: "square", vol: 0.06 }));
        sparkle(0.24, base * 3); break;
      }
      case "start": [392, 523, 659].forEach((f, i) => tone(f, i * 0.08, 0.12, { type: "triangle" })); break;
      case "finish": // giai điệu chiến thắng nhỏ
        [[523, 0], [659, 0.12], [784, 0.24], [1047, 0.36], [784, 0.52], [1047, 0.62]].forEach(([f, t]) => tone(f, t, 0.2, { type: "square", vol: 0.06 }));
        tone(1047, 0.62, 0.5, { type: "triangle", vol: 0.12 }); sparkle(0.75, 2093); break;
    }
  } catch { /* trình duyệt chặn âm thanh: bỏ qua */ }
}
