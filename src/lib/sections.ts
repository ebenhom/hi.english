// Một đề/bài luyện gồm nhiều "part" (section): ví dụ Listening 4 part, Reading 3 passage, Writing Task 1 + Task 2.
import { parseQuestions, Question } from "./questions";

export type Attachment = { name: string; url: string; mime?: string };
export type Section = {
  id: string;
  title: string;
  instructions?: string;
  passage?: string;      // bài đọc / transcript / đề viết / câu hỏi nói
  audioUrl?: string;
  imageUrl?: string;
  files?: Attachment[];  // file đính kèm thêm (pdf, ảnh, audio...)
  links?: string[];      // link ngoài (Drive, Docs, YouTube...)
  questionsText?: string; // câu hỏi dạng văn bản (xem hướng dẫn nhập)
  questions?: Question[]; // câu hỏi đã phân tích
  sampleAnswer?: string;
  accent?: "en-GB" | "en-US"; // Listening: giọng máy đọc mặc định
  recordEach?: boolean;  // Speaking: ghi âm riêng từng câu hỏi (Part 1, Part 3)
};

/** Các câu hỏi Speaking trong 1 part: mỗi dòng có dấu "?" là 1 câu (nếu không có thì mỗi dòng 1 câu) */
export function speakingQuestions(passage?: string) {
  const lines = (passage ?? "").split(/\r?\n/).map((l) => l.replace(/^\s*(\d+[.)]|[-*•])\s*/, "").trim()).filter(Boolean);
  const q = lines.filter((l) => /\?\s*$/.test(l));
  return q.length ? q : lines;
}

/** Part này có ghi âm tách từng câu không (mặc định: Part 1 và Part 3) */
export function recordsEach(s: Section, testTitle = "") {
  if (s.recordEach != null) return s.recordEach && speakingQuestions(s.passage).length > 0;
  return /part\s*[13]\b/i.test(`${s.title} ${s.title ? "" : testTitle}`) && speakingQuestions(s.passage).length > 1;
}

type TestLike = { title: string; instructions: string | null; passage: string | null; audioUrl: string | null; imageUrl: string | null; questions: unknown; sections: unknown; sampleAnswer: string | null };

/** Lấy danh sách part của đề (đề cũ chỉ có 1 part thì tự chuyển) */
export function getSections(t: TestLike): Section[] {
  const secs = (t.sections as Section[] | null) ?? [];
  if (secs.length) return secs;
  return [{
    id: "s1", title: "", instructions: t.instructions ?? undefined, passage: t.passage ?? undefined,
    audioUrl: t.audioUrl ?? undefined, imageUrl: t.imageUrl ?? undefined,
    questions: (t.questions as Question[]) ?? [], sampleAnswer: t.sampleAnswer ?? undefined,
  }];
}

/** Phân tích câu hỏi các part, gắn mã câu duy nhất, trả về danh sách câu gộp để chấm */
export function buildSections(raw: Section[]): { sections: Section[]; all: Question[]; errors: string[] } {
  const errors: string[] = [];
  const all: Question[] = [];
  const sections = raw.map((s, i) => {
    const { questions, errors: errs } = parseQuestions(s.questionsText ?? "");
    errs.forEach((e) => errors.push(`Part ${i + 1}: ${e}`));
    const pre = (id: string) => `${s.id}-${id}`;
    const qs = questions.map((q) => ({
      ...q, id: pre(q.id),
      ...(q.group ? { group: pre(q.group) } : {}),
      ...(q.text ? { text: q.text.replace(/\[\[([^\]]+)\]\]/g, (_, id) => `[[${pre(id)}]]`) } : {}),
    }));
    all.push(...qs);
    return { ...s, questions: qs };
  });
  return { sections, all, errors };
}

/** Đề chấm tự động (trắc nghiệm, điền từ): Reading, Listening và đề tự do */
export const isObjectiveSkill = (s: string) => s === "READING" || s === "LISTENING" || s === "GENERAL";
