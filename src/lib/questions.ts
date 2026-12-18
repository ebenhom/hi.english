// Định dạng câu hỏi dùng chung cho đề thi và bài tập ngữ pháp.
// Admin nhập mỗi câu một dòng:  LOẠI | câu hỏi | lựa chọn (cách nhau bằng ;) | đáp án | giải thích
// Dòng bắt đầu bằng # là tiêu đề nhóm câu hỏi.

export type QType = "MCQ" | "TFNG" | "YNNG" | "GAP" | "MATCH" | "REWRITE" | "HEADER";
export type Option = { key: string; text: string };
export type Question = {
  id: string;
  type: QType;
  prompt: string;
  options?: Option[];
  answer?: string; // đáp án đúng; nhiều đáp án chấp nhận cách nhau bằng "/"
  explanation?: string;
};

export const QTYPE_LABEL: Record<QType, string> = {
  MCQ: "Trắc nghiệm",
  TFNG: "True / False / Not Given",
  YNNG: "Yes / No / Not Given",
  GAP: "Điền từ",
  MATCH: "Nối (chọn từ danh sách)",
  REWRITE: "Viết lại câu / sửa lỗi",
  HEADER: "Tiêu đề nhóm",
};

const FIXED: Record<string, string[]> = {
  TFNG: ["TRUE", "FALSE", "NOT GIVEN"],
  YNNG: ["YES", "NO", "NOT GIVEN"],
};

export function fixedOptions(type: QType): Option[] | undefined {
  return FIXED[type]?.map((t) => ({ key: t, text: t }));
}

function parseOptions(raw: string): Option[] {
  const parts = raw.split(";").map((s) => s.trim()).filter(Boolean);
  return parts.map((p, i) => {
    const m = p.match(/^([A-Za-z]{1,4}|[ivxlIVXL]{1,6})[\.\)]\s+(.*)$/);
    if (m) return { key: m[1], text: m[2] };
    return { key: String.fromCharCode(65 + i), text: p };
  });
}

export function parseQuestions(text: string): { questions: Question[]; errors: string[] } {
  const questions: Question[] = [];
  const errors: string[] = [];
  const lines = text.split(/\r?\n/);
  lines.forEach((line, idx) => {
    const l = line.trim();
    if (!l) return;
    if (l.startsWith("#")) {
      questions.push({ id: `h${idx}`, type: "HEADER", prompt: l.replace(/^#+\s*/, "") });
      return;
    }
    const cols = l.split("|").map((c) => c.trim());
    const type = (cols[0] || "").toUpperCase() as QType;
    if (!QTYPE_LABEL[type] || type === "HEADER") {
      errors.push(`Dòng ${idx + 1}: loại câu hỏi "${cols[0]}" không hợp lệ`);
      return;
    }
    const [, prompt = "", opts = "", answer = "", explanation = ""] = cols;
    if (!answer) errors.push(`Dòng ${idx + 1}: thiếu đáp án`);
    const q: Question = { id: `q${idx}`, type, prompt, answer, explanation: explanation || undefined };
    if (type === "MCQ" || type === "MATCH") {
      q.options = parseOptions(opts);
      if (!q.options.length) errors.push(`Dòng ${idx + 1}: câu ${type} cần lựa chọn`);
    }
    questions.push(q);
  });
  return { questions, errors };
}

export function questionsToText(qs: Question[]): string {
  return qs
    .map((q) => {
      if (q.type === "HEADER") return `# ${q.prompt}`;
      const opts = q.options?.map((o) => `${o.key}. ${o.text}`).join("; ") ?? "";
      return [q.type, q.prompt, opts, q.answer ?? "", q.explanation ?? ""].join(" | ");
    })
    .join("\n");
}

export function norm(s: string) {
  return s
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[.,!?;:"]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function isCorrect(q: Question, given: string | undefined) {
  if (!given || !q.answer) return false;
  const accepted = q.answer.split("/").map(norm);
  const g = norm(given);
  if (q.type === "TFNG" || q.type === "YNNG") {
    const alias: Record<string, string> = { t: "true", f: "false", ng: "not given", y: "yes", n: "no" };
    return accepted.map((a) => alias[a] ?? a).includes(alias[g] ?? g);
  }
  return accepted.includes(g);
}

export function gradeAnswers(qs: Question[], answers: Record<string, string>) {
  const real = qs.filter((q) => q.type !== "HEADER");
  const details = real.map((q) => ({ id: q.id, correct: isCorrect(q, answers[q.id]) }));
  return { score: details.filter((d) => d.correct).length, total: real.length, details };
}

export function answerLabel(q: Question, key?: string) {
  if (!key) return "(bỏ trống)";
  const o = q.options?.find((x) => x.key === key);
  return o ? `${o.key}. ${o.text}` : key;
}
