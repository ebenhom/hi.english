// Bảng quy đổi số câu đúng (trên 40) sang band IELTS
const LISTENING: [number, number][] = [
  [39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5],
  [16, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [2, 2], [1, 1],
];
const READING_ACADEMIC: [number, number][] = [
  [39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5],
  [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [2, 2], [1, 1],
];

export function rawToBand(skill: "READING" | "LISTENING", score: number, total: number) {
  if (!total) return null;
  const raw40 = total === 40 ? score : Math.round((score / total) * 40);
  const table = skill === "LISTENING" ? LISTENING : READING_ACADEMIC;
  for (const [min, band] of table) if (raw40 >= min) return band;
  return 0;
}

/** Làm tròn theo quy tắc IELTS: .25 lên .5, .75 lên số nguyên */
export function roundIelts(x: number) {
  return Math.round(x * 2) / 2;
}

export function avg(nums: number[]) {
  if (!nums.length) return null;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

export const WRITING_CRITERIA = [
  { key: "TR", label: "Task Achievement / Response" },
  { key: "CC", label: "Coherence & Cohesion" },
  { key: "LR", label: "Lexical Resource" },
  { key: "GRA", label: "Grammatical Range & Accuracy" },
];
export const SPEAKING_CRITERIA = [
  { key: "FC", label: "Fluency & Coherence" },
  { key: "LR", label: "Lexical Resource" },
  { key: "GRA", label: "Grammatical Range & Accuracy" },
  { key: "P", label: "Pronunciation" },
];

export function fmtBand(b: number | null | undefined) {
  return b == null ? "–" : b.toFixed(1);
}
