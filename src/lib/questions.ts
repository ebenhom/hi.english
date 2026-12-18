// Định dạng câu hỏi dùng chung cho đề thi và bài tập ngữ pháp.
// Admin nhập mỗi câu một dòng:  LOẠI | câu hỏi | lựa chọn (cách nhau bằng ;) | đáp án | giải thích
// Dòng bắt đầu bằng # là tiêu đề nhóm câu hỏi.
// Khối điền chỗ trống trong đoạn văn / bảng / ghi chú:
//   CLOZE | hướng dẫn | (tuỳ chọn) danh sách từ cho sẵn A. ...; B. ...
//   The museum opens at {9/nine} a.m. and tickets cost £{12}.
//   END

export type QType = "MCQ" | "MULTI" | "TFNG" | "YNNG" | "GAP" | "MATCH" | "REWRITE" | "HEADER" | "CLOZE";
export type Option = { key: string; text: string };
export type Question = {
  id: string;
  type: QType;
  prompt: string;
  options?: Option[];
  answer?: string; // đáp án đúng; nhiều đáp án chấp nhận cách nhau bằng "/"
  explanation?: string;
  text?: string;   // CLOZE: đoạn văn có chỗ trống dạng [[id]]
  group?: string;  // câu (chỗ trống) thuộc khối CLOZE nào
};

/** Câu có tính điểm (không phải tiêu đề nhóm hay khung đoạn văn) */
export const isScored = (q: Question) => q.type !== "HEADER" && q.type !== "CLOZE";
/** Số điểm của câu: "chọn 2 đáp án" = 2 điểm như thi thật */
export const marks = (q: Question) => (q.type === "MULTI" ? Math.max(1, (q.answer ?? "").split(",").filter(Boolean).length) : 1);
/** Đánh số câu liên tục: trả về số bắt đầu của mỗi câu */
export function numbering(qs: Question[], start = 1) {
  const no: Record<string, { from: number; to: number }> = {};
  let n = start;
  for (const q of qs) if (isScored(q)) { const m = marks(q); no[q.id] = { from: n, to: n + m - 1 }; n += m; }
  return { no, next: n };
}
export const totalMarks = (qs: Question[]) => qs.filter(isScored).reduce((a, q) => a + marks(q), 0);

export const QTYPE_LABEL: Record<QType, string> = {
  MCQ: "Trắc nghiệm (1 đáp án)",
  MULTI: "Chọn 2–3 đáp án (Choose TWO/THREE)",
  TFNG: "True / False / Not Given",
  YNNG: "Yes / No / Not Given",
  GAP: "Điền từ",
  MATCH: "Nối (chọn từ danh sách)",
  REWRITE: "Viết lại câu / sửa lỗi",
  HEADER: "Tiêu đề nhóm",
  CLOZE: "Điền vào đoạn văn / bảng / ghi chú",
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
  for (let idx = 0; idx < lines.length; idx++) {
    const l = lines[idx].trim();
    if (!l) continue;
    if (l.startsWith("#")) {
      questions.push({ id: `h${idx}`, type: "HEADER", prompt: l.replace(/^#+\s*/, "") });
      continue;
    }
    const cols = l.split("|").map((c) => c.trim());
    const type = (cols[0] || "").toUpperCase() as QType;
    if (type === "CLOZE") {
      // đọc tới dòng END
      const body: string[] = [];
      let j = idx + 1;
      while (j < lines.length && lines[j].trim().toUpperCase() !== "END") body.push(lines[j++]);
      if (j >= lines.length) errors.push(`Dòng ${idx + 1}: khối CLOZE thiếu dòng END ở cuối`);
      const r = parseCloze(`c${idx}`, cols[1] ?? "", cols[2] ?? "", body.join("\n"));
      if (!r.blanks.length) errors.push(`Dòng ${idx + 1}: khối CLOZE chưa có chỗ trống nào (viết đáp án trong ngoặc nhọn, vd {nine})`);
      questions.push(r.container, ...r.blanks);
      idx = j;
      continue;
    }
    if (!QTYPE_LABEL[type] || type === "HEADER") {
      errors.push(`Dòng ${idx + 1}: loại câu hỏi "${cols[0]}" không hợp lệ`);
      continue;
    }
    const [, prompt = "", opts = "", answer = "", explanation = ""] = cols;
    if (!answer) errors.push(`Dòng ${idx + 1}: thiếu đáp án`);
    const q: Question = { id: `q${idx}`, type, prompt, answer, explanation: explanation || undefined };
    if (type === "MCQ" || type === "MATCH" || type === "MULTI") {
      q.options = parseOptions(opts);
      if (!q.options.length) errors.push(`Dòng ${idx + 1}: câu ${type} cần lựa chọn`);
    }
    if (type === "MULTI") {
      q.answer = answer.split(/[,;\s]+/).map((x) => x.trim().toUpperCase()).filter(Boolean).sort().join(",");
      if (q.answer.split(",").length < 2) errors.push(`Dòng ${idx + 1}: câu MULTI cần ít nhất 2 đáp án, vd: B,D`);
    }
    questions.push(q);
  }
  return { questions, errors };
}

/** Khối CLOZE: mỗi {đáp án} trong đoạn văn thành 1 chỗ trống (1 câu) */
function parseCloze(id: string, instructions: string, box: string, body: string) {
  const options = box ? parseOptions(box) : undefined;
  const blanks: Question[] = [];
  let k = 0;
  const marked = body.replace(/\{([^{}]+)\}/g, (_, ans: string) => {
    const qid = `${id}_${k++}`;
    blanks.push({ id: qid, type: options ? "MATCH" : "GAP", prompt: "", answer: ans.trim(), options, group: id });
    return `[[${qid}]]`;
  });
  // đề bài của từng chỗ trống = dòng chứa nó (để hiện trong bảng đáp án)
  for (const q of blanks) {
    const line = marked.split("\n").find((x) => x.includes(`[[${q.id}]]`)) ?? "";
    q.prompt = line.replace(`[[${q.id}]]`, "____").replace(/\[\[[^\]]+\]\]/g, "…").replace(/^\s*\|/, "").replace(/\|\s*$/, "").replace(/\s*\|\s*/g, " · ").replace(/^[-*•]\s*/, "").trim();
  }
  const container: Question = { id, type: "CLOZE", prompt: instructions, text: marked, options, explanation: body };
  return { container, blanks };
}

export function questionsToText(qs: Question[]): string {
  return qs
    .map((q) => {
      if (q.type === "HEADER") return `# ${q.prompt}`;
      if (q.group) return null; // chỗ trống đã nằm trong khối CLOZE
      if (q.type === "CLOZE") {
        const box = q.options?.map((o) => `${o.key}. ${o.text}`).join("; ") ?? "";
        return `CLOZE | ${q.prompt}${box ? ` | ${box}` : ""}\n${q.explanation ?? ""}\nEND`;
      }
      const opts = q.options?.map((o) => `${o.key}. ${o.text}`).join("; ") ?? "";
      return [q.type, q.prompt, opts, q.answer ?? "", q.explanation ?? ""].join(" | ");
    })
    .filter((x) => x != null)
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
  if (q.type === "MULTI") return multiScore(q, given) === marks(q);
  const accepted = q.answer.split("/").map(norm);
  const g = norm(given);
  if (q.type === "TFNG" || q.type === "YNNG") {
    const alias: Record<string, string> = { t: "true", f: "false", ng: "not given", y: "yes", n: "no" };
    return accepted.map((a) => alias[a] ?? a).includes(alias[g] ?? g);
  }
  return accepted.includes(g);
}

/** Câu chọn nhiều đáp án: mỗi chữ cái đúng được 1 điểm (không tính nếu chọn thừa) */
export function multiScore(q: Question, given: string | undefined) {
  const ans = new Set((q.answer ?? "").split(",").filter(Boolean));
  const g = (given ?? "").split(",").filter(Boolean);
  if (g.length > ans.size) return 0;
  return g.filter((x) => ans.has(x)).length;
}

export function gradeAnswers(qs: Question[], answers: Record<string, string>) {
  const real = qs.filter(isScored);
  const details = real.map((q) => ({ id: q.id, correct: isCorrect(q, answers[q.id]), points: q.type === "MULTI" ? multiScore(q, answers[q.id]) : isCorrect(q, answers[q.id]) ? 1 : 0 }));
  return { score: details.reduce((a, d) => a + d.points, 0), total: totalMarks(qs), details };
}

export function answerLabel(q: Question, key?: string) {
  if (!key) return "(bỏ trống)";
  if (q.type === "MULTI") return key.split(",").filter(Boolean).map((k) => { const o = q.options?.find((x) => x.key === k); return o ? `${o.key}. ${o.text}` : k; }).join(" + ");
  const o = q.options?.find((x) => x.key === key);
  return o ? (o.text === o.key ? o.key : `${o.key}. ${o.text}`) : key;
}
