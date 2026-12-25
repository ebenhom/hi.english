// Các dạng luyện + trò chơi phải làm hết thì mới tính là "hoàn thành bộ từ"
export const PRACTICE_MODES = {
  quiz: "Từ → Nghĩa", reverse: "Nghĩa → Từ", listen: "Nghe & gõ", fill: "Điền vào câu", speak: "Luyện phát âm",
  match: "Ghép từ", scramble: "Xếp chữ", speed: "Đúng hay sai?", memory: "Lật thẻ trí nhớ",
} as const;
export type PracticeMode = keyof typeof PRACTICE_MODES;

type WordLike = { word: string; example: string | null };
export const canFill = (w: WordLike) => !!w.example && w.example.toLowerCase().includes(w.word.toLowerCase());
export const canScramble = (w: WordLike) => /^[a-zA-Z' -]{2,24}$/.test(w.word);

/** Dạng nào bộ từ này làm được (bộ không có câu ví dụ thì bỏ "Điền vào câu"...) */
export function requiredModes(words: WordLike[]): PracticeMode[] {
  return (Object.keys(PRACTICE_MODES) as PracticeMode[]).filter((m) => {
    if (m === "fill") return words.some(canFill);
    if (m === "scramble") return words.some(canScramble);
    if (m === "speed" || m === "memory" || m === "quiz" || m === "reverse") return words.length >= 2;
    return words.length > 0;
  });
}

/** Lưu trong bảng Progress với key này: { [mode]: ngày hoàn thành (ISO) } */
export const modesKey = (setId: string) => `vmodes:${setId}`;
export type ModesDone = Partial<Record<PracticeMode, string>>;
