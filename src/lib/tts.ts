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

/** Gán giọng cho từng người nói: xen kẽ nữ/nam, hoặc theo tên (Man/Woman, Mr/Mrs...) */
export function assignVoices(segments: Segment[], voices: SpeechSynthesisVoice[]) {
  const en = voices.filter((v) => v.lang.toLowerCase().startsWith("en"));
  const female = en.filter((v) => FEMALE_VOICE.test(v.name) && !/\bmale\b/i.test(v.name.replace(/female/i, "")));
  const male = en.filter((v) => MALE_VOICE.test(v.name) && !/female/i.test(v.name));
  const prefer = (list: SpeechSynthesisVoice[]) => list.find((v) => /en-GB/i.test(v.lang)) ?? list[0];
  const fVoice = prefer(female) ?? prefer(en);
  const mVoice = prefer(male) ?? prefer(en.filter((v) => v !== fVoice)) ?? fVoice;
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
