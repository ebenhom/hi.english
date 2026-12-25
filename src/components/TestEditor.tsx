"use client";
import { isObjectiveSkill } from "@/lib/sections";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, ChevronUp, ChevronDown, Save, ListPlus } from "lucide-react";
import { saveTestJson, type TestInput } from "@/lib/actions/admin";
import { parseQuestions, QTYPE_LABEL, QType, isScored } from "@/lib/questions";
import { type Section, recordsEach, speakingQuestions } from "@/lib/sections";
import { EXAMS } from "@/lib/exams";
import VisibilityField from "./VisibilityField";
import { UrlOrUpload, FilesAndLinks } from "./FilePicker";
import QuestionHelp from "./QuestionHelp";
import { QUESTION_TEMPLATES } from "@/lib/question-templates";

const uid = () => "s" + Math.random().toString(36).slice(2, 8);

const PART_NAME: Record<string, string> = { READING: "Passage", LISTENING: "Part", WRITING: "Task", SPEAKING: "Part", GENERAL: "Phần" };
const TAG_SUGGEST = ["Từ vựng", "Ngữ pháp", "Đề thi", "Đọc hiểu", "Phát âm", "Tổng hợp"];

export default function TestEditor({ initial, students, setTitle, grammarLessons = [] }: { initial: TestInput; students: { id: string; name: string }[]; setTitle?: string; grammarLessons?: { id: string; title: string }[] }) {
  const router = useRouter();
  const [t, setT] = useState<TestInput>(initial);
  const [open, setOpen] = useState(0);
  const [msg, setMsg] = useState<{ ok?: string; error?: string }>({});
  const [busy, setBusy] = useState(false);
  const objective = isObjectiveSkill(t.skill);
  const set = (patch: Partial<TestInput>) => setT((x) => ({ ...x, ...patch }));
  const setSec = (i: number, patch: Partial<Section>) => setT((x) => ({ ...x, sections: x.sections.map((s, j) => (j === i ? { ...s, ...patch } : s)) }));
  const addSec = () => {
    const n = t.sections.length + 1;
    setT((x) => ({ ...x, sections: [...x.sections, { id: uid(), title: `${PART_NAME[x.skill]} ${n}`, questionsText: "", files: [], links: [] }] }));
    setOpen(t.sections.length);
  };
  const move = (i: number, d: number) => setT((x) => {
    const a = [...x.sections]; const j = i + d;
    if (j < 0 || j >= a.length) return x;
    [a[i], a[j]] = [a[j], a[i]]; return { ...x, sections: a };
  });

  async function save() {
    setBusy(true); setMsg({});
    const r = await saveTestJson(t);
    setMsg(r);
    setBusy(false);
    if (r.id && !t.id) router.replace(`/admin/tests/${r.id}`);
    else router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="card grid gap-3 md:grid-cols-4">
        <div className="md:col-span-2"><label className="label">Tên đề / bài luyện</label><input value={t.title} onChange={(e) => set({ title: e.target.value })} className="input" placeholder="IELTS Listening Test 1" /></div>
        <div><label className="label">Loại đề</label>
          <select value={t.exam} onChange={(e) => set({ exam: e.target.value })} className="input">{EXAMS.map((e) => <option key={e.key} value={e.key}>{e.label}</option>)}</select>
        </div>
        <div><label className="label">Kỹ năng</label>
          <select value={t.skill} onChange={(e) => set({ skill: e.target.value })} className="input">
            <option value="READING">Reading</option><option value="LISTENING">Listening</option><option value="WRITING">Writing</option><option value="SPEAKING">Speaking</option><option value="GENERAL">Tự do (từ vựng, ngữ pháp, đề tổng hợp...)</option>
          </select>
        </div>
        <div><label className="label">Dạng</label>
          <select value={t.kind} onChange={(e) => set({ kind: e.target.value })} className="input"><option value="PRACTICE">Bài tập / luyện nhỏ</option><option value="MOCK">Đề thi thử (đầy đủ)</option></select>
        </div>
        <div><label className="label">Dạng câu hỏi (ghi chú)</label><input value={t.questionType ?? ""} onChange={(e) => set({ questionType: e.target.value })} className="input" placeholder="TFNG, Matching headings..." /></div>
        <div><label className="label">Thời gian (phút)</label><input type="number" value={t.timeLimit ?? ""} onChange={(e) => set({ timeLimit: parseInt(e.target.value) || null })} className="input" /></div>
        {t.setId ? (
          <div className="md:col-span-2 text-sm"><div className="label">Ai được dùng</div><p className="rounded-lg bg-cloud p-2 text-denim">Theo bộ đề <b>{setTitle}</b> (đổi trong trang bộ đề)</p></div>
        ) : (
          <VisibilityField className="md:col-span-2" students={students} visibility={t.visibility} allowed={t.allowedUserIds} onChange={(v, a) => set({ visibility: v, allowedUserIds: a })} />
        )}
        <div className="md:col-span-2"><label className="label">Hướng dẫn chung</label><input value={t.instructions ?? ""} onChange={(e) => set({ instructions: e.target.value })} className="input" /></div>
        <div className="md:col-span-2"><label className="label">Mẹo làm bài (hiện trước khi làm)</label><input value={t.tips ?? ""} onChange={(e) => set({ tips: e.target.value })} className="input" /></div>
        <TagsField tags={t.tags ?? []} onChange={(tags) => set({ tags })} />
        {grammarLessons.length > 0 && (
          <details className="md:col-span-4 rounded-lg bg-cloud p-2 text-sm" open={(t.grammarIds ?? []).length > 0}>
            <summary className="cursor-pointer font-semibold">Gắn vào bài ngữ pháp ({(t.grammarIds ?? []).length}) <span className="font-normal text-denim">– bài tập này hiện thêm ở cuối các bài ngữ pháp được chọn</span></summary>
            <div className="mt-2 grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
              {grammarLessons.map((g) => (
                <label key={g.id} className="flex items-center gap-2"><input type="checkbox" checked={(t.grammarIds ?? []).includes(g.id)} onChange={(e) => set({ grammarIds: e.target.checked ? [...(t.grammarIds ?? []), g.id] : (t.grammarIds ?? []).filter((x) => x !== g.id) })} />{g.title}</label>
              ))}
            </div>
          </details>
        )}
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={t.published} onChange={(e) => set({ published: e.target.checked })} /> Hiển thị (bỏ tick = bản nháp)</label>
        <label className="flex items-center gap-2 text-sm md:col-span-3"><input type="checkbox" checked={t.isPlacement} onChange={(e) => set({ isPlacement: e.target.checked })} /> Dùng làm <b>bài kiểm tra đầu vào</b> (học sinh chưa biết band sẽ làm bài này để ước tính band)</label>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="h2">Các {PART_NAME[t.skill].toLowerCase()} trong đề ({t.sections.length})</h2>
        <button type="button" onClick={addSec} className="btn-secondary btn-sm"><Plus size={14} />Thêm {PART_NAME[t.skill].toLowerCase()}</button>
      </div>

      {t.sections.map((s, i) => {
        const parsed = parseQuestions(s.questionsText ?? "");
        const count = parsed.questions.filter(isScored).length;
        return (
          <div key={s.id} className="card">
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => setOpen(open === i ? -1 : i)} className="flex-1 text-left font-bold">
                {i + 1}. {s.title || `${PART_NAME[t.skill]} ${i + 1}`} {objective && <span className="badge ml-2">{count} câu</span>}
              </button>
              <button type="button" onClick={() => move(i, -1)} className="rounded p-1 hover:bg-cloud" title="Lên"><ChevronUp size={16} /></button>
              <button type="button" onClick={() => move(i, 1)} className="rounded p-1 hover:bg-cloud" title="Xuống"><ChevronDown size={16} /></button>
              <button type="button" onClick={() => { if (confirm("Xóa part này?")) setT((x) => ({ ...x, sections: x.sections.filter((_, j) => j !== i) })); }} className="rounded p-1 text-bad hover:bg-cloud" title="Xóa"><Trash2 size={16} /></button>
            </div>
            {open === i && (
              <div className="mt-4 space-y-3">
                <div className="grid gap-3 md:grid-cols-2">
                  <div><label className="label">Tên part</label><input value={s.title} onChange={(e) => setSec(i, { title: e.target.value })} className="input" /></div>
                  <div><label className="label">Hướng dẫn part</label><input value={s.instructions ?? ""} onChange={(e) => setSec(i, { instructions: e.target.value })} className="input" placeholder="Questions 1–10: Complete the form..." /></div>
                </div>
                <div>
                  <label className="label">{t.skill === "READING" ? "Bài đọc" : t.skill === "GENERAL" ? "Đoạn văn / hướng dẫn (không bắt buộc)" : t.skill === "LISTENING" ? "Transcript (học sinh xem sau khi nộp; không có audio thì máy đọc)" : t.skill === "WRITING" ? "Đề bài" : "Câu hỏi / cue card"}</label>
                  <textarea value={s.passage ?? ""} onChange={(e) => setSec(i, { passage: e.target.value })} rows={8} className="input text-sm" />
                </div>
                <div className="grid gap-3 md:grid-cols-2">
                  <UrlOrUpload label="Audio (Listening)" value={s.audioUrl ?? ""} onChange={(v) => setSec(i, { audioUrl: v })} accept="audio/*" />
                  <UrlOrUpload label="Ảnh (biểu đồ, bản đồ...)" value={s.imageUrl ?? ""} onChange={(v) => setSec(i, { imageUrl: v })} accept="image/*" />
                </div>
                {t.skill === "LISTENING" && (
                  <div className="flex flex-wrap items-center gap-2 text-sm"><span className="label mb-0">Giọng máy đọc (khi không có audio):</span>
                    <select value={s.accent ?? "en-GB"} onChange={(e) => setSec(i, { accent: e.target.value as "en-GB" | "en-US" })} className="input w-auto py-1"><option value="en-GB">Anh – Anh (UK)</option><option value="en-US">Anh – Mỹ (US)</option></select>
                    <span className="text-xs text-denim">Học sinh vẫn đổi được UK/US khi nghe.</span>
                  </div>
                )}
                <div>
                  <label className="label">File / link đính kèm thêm</label>
                  <FilesAndLinks files={s.files ?? []} links={s.links ?? []} onFiles={(f) => setSec(i, { files: f })} onLinks={(l) => setSec(i, { links: l })} />
                </div>
                {objective ? (
                  <div className="space-y-2">
                    <label className="label">Câu hỏi và đáp án (chấm tự động)</label>
                    <TemplatePicker onAdd={(line) => setSec(i, { questionsText: ((s.questionsText ?? "").trimEnd() + "\n" + line).trimStart() })} />
                    <QuestionBuilder onAdd={(line) => setSec(i, { questionsText: ((s.questionsText ?? "").trimEnd() + "\n" + line).trimStart() })} />
                    <QuestionHelp />
                    <textarea value={s.questionsText ?? ""} onChange={(e) => setSec(i, { questionsText: e.target.value })} rows={10} className="input font-mono text-xs" placeholder={"# Questions 1-3\nTFNG | The museum opened in 1990. | | FALSE | Đoạn B nói 1985"} />
                    {parsed.errors.length > 0 ? <pre className="whitespace-pre-wrap rounded-lg bg-bad/10 p-2 text-xs text-bad">{parsed.errors.join("\n")}</pre> : <p className="text-xs text-ok">✓ {count} câu hợp lệ</p>}
                  </div>
                ) : (
                  <div className="space-y-2">
                  {t.skill === "SPEAKING" && (
                    <label className="flex items-start gap-2 rounded-lg bg-cloud p-2 text-sm">
                      <input type="checkbox" className="mt-1" checked={recordsEach(s, t.title)} onChange={(e) => setSec(i, { recordEach: e.target.checked })} />
                      <span>Ghi âm riêng từng câu hỏi (dùng cho Part 1, Part 3). Mỗi dòng có dấu “?” trong ô câu hỏi là 1 câu: hiện {speakingQuestions(s.passage).length} câu.</span>
                    </label>
                  )}
                  <div><label className="label">Bài mẫu của part này (học sinh xem sau khi nộp)</label><textarea value={s.sampleAnswer ?? ""} onChange={(e) => setSec(i, { sampleAnswer: e.target.value })} rows={5} className="input text-sm" /></div>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}

      {msg.error && <pre className="whitespace-pre-wrap rounded-lg bg-bad/10 p-3 text-sm text-bad">{msg.error}</pre>}
      {msg.ok && <p className="rounded-lg bg-ok/10 p-3 text-sm text-ok">✓ {msg.ok}</p>}
      <div className="sticky bottom-3 z-10 flex justify-end">
        <button type="button" onClick={save} disabled={busy} className="btn shadow-lg"><Save size={16} />{busy ? "Đang lưu..." : "Lưu đề"}</button>
      </div>
    </div>
  );
}

/** Chèn mẫu dạng câu hỏi IELTS */
function TemplatePicker({ onAdd }: { onAdd: (text: string) => void }) {
  return (
    <select className="input text-sm" value="" onChange={(e) => { const t = QUESTION_TEMPLATES[Number(e.target.value)]; if (t) onAdd(t.text); }}>
      <option value="">+ Chèn mẫu dạng câu hỏi IELTS (rồi sửa nội dung)...</option>
      {["Listening", "Reading"].map((g) => (
        <optgroup key={g} label={g}>
          {QUESTION_TEMPLATES.map((t, i) => t.group === g && <option key={i} value={i}>{t.name}</option>)}
        </optgroup>
      ))}
    </select>
  );
}

/** Form nhỏ để thêm 1 câu hỏi mà không cần nhớ cú pháp */
function QuestionBuilder({ onAdd }: { onAdd: (line: string) => void }) {
  const [type, setType] = useState<QType>("MCQ");
  const [prompt, setPrompt] = useState("");
  const [opts, setOpts] = useState("");
  const [answer, setAnswer] = useState("");
  const [expl, setExpl] = useState("");
  const [text, setText] = useState("");
  const needOpts = type === "MCQ" || type === "MATCH" || type === "MULTI";
  const fmtOpts = (raw: string) => raw.split("\n").map((x) => x.trim()).filter(Boolean).map((x, k) => (/^[A-Za-z]{1,4}[.)]\s|^[ivxlIVXL]{1,6}[.)]\s/.test(x) ? x : `${String.fromCharCode(65 + k)}. ${x}`)).join("; ");
  function add() {
    if (type === "HEADER") { if (prompt) onAdd(`# ${prompt}`); setPrompt(""); return; }
    if (type === "CLOZE") {
      if (!/\{[^}]+\}/.test(text)) { alert("Đoạn văn chưa có chỗ trống. Viết đáp án trong ngoặc nhọn, vd: opens at {9/nine} a.m."); return; }
      const box = opts.trim() ? ` | ${fmtOpts(opts)}` : "";
      onAdd(`CLOZE | ${prompt.replace(/\|/g, "/")}${box}\n${text.trim()}\nEND`);
      setPrompt(""); setOpts(""); setText("");
      return;
    }
    if (!prompt && type !== "GAP") return;
    if (!answer) { alert("Chưa nhập đáp án đúng"); return; }
    const o = needOpts ? fmtOpts(opts) : "";
    onAdd([type, prompt.replace(/\|/g, "/"), o, answer.replace(/\|/g, "/"), expl.replace(/\|/g, "/")].join(" | "));
    setPrompt(""); setOpts(""); setAnswer(""); setExpl("");
  }
  return (
    <details className="rounded-xl bg-powder/50 p-3">
      <summary className="flex cursor-pointer items-center gap-2 text-sm font-semibold"><ListPlus size={16} />Thêm câu hỏi bằng form (không cần nhớ cú pháp)</summary>
      <div className="mt-3 grid gap-2 md:grid-cols-2">
        <div><label className="label">Loại câu</label>
          <select value={type} onChange={(e) => setType(e.target.value as QType)} className="input">
            {Object.entries(QTYPE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <div><label className="label">{type === "HEADER" ? "Tiêu đề nhóm" : type === "CLOZE" ? "Hướng dẫn / tiêu đề (vd: BOOKING FORM)" : "Câu hỏi"}</label><input value={prompt} onChange={(e) => setPrompt(e.target.value)} className="input" placeholder={type === "GAP" ? "The library opens at ____ a.m." : ""} /></div>
        {type === "CLOZE" && (
          <div className="md:col-span-2">
            <label className="label">Đoạn văn / ghi chú / bảng: viết đáp án trong ngoặc nhọn {"{ }"}</label>
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={6} className="input font-mono text-xs" placeholder={"Name: Sarah {Bennett}\nPhone: {07946 312 588}\n| Day | Time |\n| Tuesday | {6.30/6:30} pm |"} />
            <p className="mt-1 text-xs text-denim">Mỗi {"{...}"} là 1 chỗ trống (1 câu). Nhiều đáp án đúng: {"{14th/14}"}. Dòng bắt đầu bằng | sẽ thành bảng.</p>
          </div>
        )}
        {needOpts && <div className="md:col-span-2"><label className="label">Các lựa chọn (mỗi dòng 1 lựa chọn)</label><textarea value={opts} onChange={(e) => setOpts(e.target.value)} rows={3} className="input text-sm" placeholder={"to compare\nto explain\nto criticise"} /></div>}
        {type === "CLOZE" && <div className="md:col-span-2"><label className="label">Danh sách từ cho sẵn (không bắt buộc, mỗi dòng 1 từ; khi có thì đáp án trong {"{ }"} là chữ cái A, B...)</label><textarea value={opts} onChange={(e) => setOpts(e.target.value)} rows={3} className="input text-sm" /></div>}
        {type !== "HEADER" && type !== "CLOZE" && (
          <>
            <div><label className="label">Đáp án đúng</label>
              {type === "TFNG" || type === "YNNG" ? (
                <select value={answer} onChange={(e) => setAnswer(e.target.value)} className="input"><option value="">— chọn —</option>{(type === "TFNG" ? ["TRUE", "FALSE", "NOT GIVEN"] : ["YES", "NO", "NOT GIVEN"]).map((x) => <option key={x}>{x}</option>)}</select>
              ) : (
                <input value={answer} onChange={(e) => setAnswer(e.target.value)} className="input" placeholder={type === "MULTI" ? "Các chữ cái đúng, vd: B,D" : needOpts ? "Chữ cái đáp án, vd: B" : "Nhiều đáp án chấp nhận: 7/seven"} />
              )}
            </div>
            <div><label className="label">Giải thích (hiện cho học sinh sau khi nộp)</label><input value={expl} onChange={(e) => setExpl(e.target.value)} className="input" placeholder="Đoạn B, dòng 3: ..." /></div>
          </>
        )}
      </div>
      <button type="button" onClick={add} className="btn btn-sm mt-3"><Plus size={14} />Thêm vào danh sách câu hỏi</button>
    </details>
  );
}

/** Nhãn lọc ở trang Luyện tập: gõ rồi Enter, hoặc bấm nhãn gợi ý */
function TagsField({ tags, onChange }: { tags: string[]; onChange: (t: string[]) => void }) {
  const [v, setV] = useState("");
  const add = (x: string) => { const k = x.trim(); if (k && !tags.includes(k)) onChange([...tags, k]); setV(""); };
  return (
    <div className="md:col-span-4">
      <label className="label">Nhãn (để học sinh lọc ở trang Luyện tập)</label>
      <div className="flex flex-wrap items-center gap-1.5">
        {tags.map((x) => <button type="button" key={x} onClick={() => onChange(tags.filter((y) => y !== x))} className="badge bg-midnight text-white" title="Bấm để bỏ">{x} ×</button>)}
        <input value={v} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); add(v); } }} onBlur={() => v && add(v)} className="input w-48 py-1 text-sm" placeholder="Gõ nhãn rồi Enter" />
        {TAG_SUGGEST.filter((x) => !tags.includes(x)).map((x) => <button type="button" key={x} onClick={() => add(x)} className="badge hover:bg-powder">+ {x}</button>)}
      </div>
    </div>
  );
}
