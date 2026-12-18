// Danh sách loại đề. GENERAL = bài luyện chung, không thuộc chứng chỉ nào (chấm thang 10).
// Muốn thêm chứng chỉ mới: thêm 1 dòng vào đây.
export const EXAMS = [
  { key: "GENERAL", label: "Luyện chung" },
  { key: "IELTS", label: "IELTS" },
  { key: "TOEIC", label: "TOEIC" },
  { key: "VSTEP", label: "VSTEP" },
  { key: "CAMBRIDGE", label: "Cambridge (KET, PET, FCE...)" },
] as const;

export function examLabel(key?: string | null) {
  return EXAMS.find((e) => e.key === key)?.label ?? key ?? "Luyện chung";
}

/** Đề IELTS được quy đổi band 0–9; các đề khác chấm thang 10 */
export const usesBand = (exam?: string | null) => exam === "IELTS";

export function fmtGrade(g: number | null | undefined) {
  return g == null ? "–" : `${Number.isInteger(g) ? g : g.toFixed(1)}/10`;
}

export function toGrade(score: number, total: number) {
  return total ? Math.round((score / total) * 100) / 10 : null;
}
