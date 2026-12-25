// Tách transcript hội thoại thành từng câu theo người nói, để máy đọc bằng nhiều giọng.
export type Segment = { speaker: string | null; text: string };

const LABEL = /(?:^|\s)((?:[A-Z][A-Za-z'.]{0,14})(?: [A-Z][A-Za-z'.]{0,14})?)\s*:\s+/g;
const FEMALE_WORDS = /^(woman|girl|female|mrs|ms|miss|lady|receptionist|mother|mum|mom|sister|wife|she)\b/i;
const MALE_WORDS = /^(man|boy|male|mr|sir|father|dad|brother|husband|he)\b/i;

/** Tên người nói: "A", "B", "Man", "Woman", "Receptionist", "John"... (xuất hiện >= 2 lần hoặc là 1 chữ cái) */
function speakerLabels(text: string) {
  const count: Record<string, number> = {};
  const lineStart = new Set<string>();
  for (const m of text.matchAll(LABEL)) {
    count[m[1]] = (count[m[1]] ?? 0) + 1;
    const before = text.slice(0, m.index! + (m[0].length - m[0].trimStart().length));
    if (!before.trim() || /\n\s*$/.test(before)) lineStart.add(m[1]);
  }
  return new Set(Object.entries(count).filter(([k, n]) => n >= 2 || lineStart.has(k) || /^[A-Z]$/.test(k) || FEMALE_WORDS.test(k) || MALE_WORDS.test(k)).map(([k]) => k));
}

export function splitTranscript(text: string): Segment[] {
  const labels = speakerLabels(text);
  const turns: Segment[] = [];
  if (labels.size) {
    const re = new RegExp(`(?:^|\\s)(${[...labels].map((l) => l.replace(/[.']/g, "\\$&")).join("|")})\\s*:\\s+`, "g");
    let last = 0; let who: string | null = null;
    for (const m of text.matchAll(re)) {
      const before = text.slice(last, m.index).trim();
      if (before) turns.push({ speaker: who, text: before });
      who = m[1]; last = m.index! + m[0].length;
    }
    const rest = text.slice(last).trim();
    if (rest) turns.push({ speaker: who, text: rest });
  } else turns.push({ speaker: null, text });
  // chia nhỏ theo câu để tua và để trình duyệt không bị ngắt giữa chừng
  const out: Segment[] = [];
  for (const t of turns) {
    const sentences = t.text.replace(/\s+/g, " ").match(/[^.!?]+[.!?]+["')\]]*|[^.!?]+$/g) ?? [t.text];
    for (const s of sentences) if (s.trim()) out.push({ speaker: t.speaker, text: s.trim() });
  }
  return out;
}

const FEMALE_VOICE = /female|zira|samantha|victoria|karen|moira|tessa|serena|susan|hazel|libby|sonia|fiona|kate|aria|jenny|emma|natasha|catherine|ava|allison|joanna|amy|salli|kimberly|google us english$/i;
const MALE_VOICE = /\bmale|david|mark|george|daniel|alex|fred|ryan|guy|thomas|arthur|james|oliver|rishi|aaron|brian|matthew|joey|justin|eric|tom\b/i;

export type Accent = "en-GB" | "en-US";

/** Giọng "tự nhiên" (neural) có ngữ điệu tốt hơn: Edge có "... Online (Natural)", Chrome có "Google ..." */
const NATURAL = /natural|neural|online|premium|enhanced|google/i;
const score = (v: SpeechSynthesisVoice) => (NATURAL.test(v.name) ? 2 : 0) + (v.localService ? 0 : 1);
const best = (list: SpeechSynthesisVoice[]) => [...list].sort((a, b) => score(b) - score(a))[0];
const isAccent = (v: SpeechSynthesisVoice, accent: Accent) => v.lang.replace("_", "-").toLowerCase() === accent.toLowerCase();

/** Chọn 1 giọng tốt nhất theo giọng UK/US (dùng cho đọc từ vựng) */
export function pickVoice(voices: SpeechSynthesisVoice[], accent: Accent, gender?: "f" | "m") {
  const en = voices.filter((v) => isAccent(v, accent));
  const pool = gender === "f" ? en.filter(isFemale) : gender === "m" ? en.filter(isMale) : en;
  return best(pool) ?? best(en);
}
const isFemale = (v: SpeechSynthesisVoice) => FEMALE_VOICE.test(v.name) && !/\bmale\b/i.test(v.name.replace(/female/i, ""));
const isMale = (v: SpeechSynthesisVoice) => MALE_VOICE.test(v.name) && !/female/i.test(v.name);

/** Ngữ điệu theo loại câu: câu hỏi lên giọng nhẹ, câu cảm thán nhanh và cao hơn một chút */
export function prosody(text: string) {
  const t = text.trim();
  if (/!["')\]]*$/.test(t)) return { pitch: 0.12, rate: 0.06 };
  if (/\?["')\]]*$/.test(t)) return { pitch: /^(do|does|did|is|are|was|were|can|could|will|would|have|has|should|may|shall)\b/i.test(t) ? 0.12 : 0.05, rate: 0 };
  return { pitch: 0, rate: 0 };
}

/** Gán giọng cho từng người nói: xen kẽ nữ/nam, hoặc theo tên (Man/Woman, Mr/Mrs...); ưu tiên giọng UK hoặc US */
export function assignVoices(segments: Segment[], voices: SpeechSynthesisVoice[], accent: Accent = "en-GB") {
  const all = voices.filter((v) => v.lang.toLowerCase().startsWith("en"));
  const local = all.filter((v) => isAccent(v, accent));
  const en = local.length ? local : all;
  const female = en.filter(isFemale);
  const male = en.filter(isMale);
  const fVoice = best(female) ?? best(en);
  const mVoice = best(male) ?? best(en.filter((v) => v !== fVoice)) ?? fVoice;
  const map: Record<string, { voice?: SpeechSynthesisVoice; pitch: number }> = {};
  let i = 0;
  for (const s of segments) {
    const k = s.speaker ?? "_";
    if (map[k]) continue;
    const g = s.speaker && FEMALE_WORDS.test(s.speaker) ? "f" : s.speaker && MALE_WORDS.test(s.speaker) ? "m" : i % 2 === 0 ? "f" : "m";
    i++;
    // nếu máy chỉ có 1 giọng thì đổi cao độ để phân biệt
    const same = fVoice === mVoice;
    map[k] = g === "f" ? { voice: fVoice, pitch: same ? 1.25 : 1 } : { voice: mVoice, pitch: same ? 0.75 : 1 };
  }
  return map;
}
