"use client";
import { useActionState, startTransition, useState } from "react";
import Link from "next/link";
import { ListPlus, Shuffle } from "lucide-react";
import { appendGrammarExercises, createGrammarMix, type SaveState } from "@/lib/actions/admin";
import { parseQuestions, isScored } from "@/lib/questions";
import VisibilityField from "./VisibilityField";
import QuestionHelp from "./QuestionHelp";

type Lesson = { id: string; title: string; topic: string; count: number };

function useForm(action: (s: SaveState, fd: FormData) => Promise<SaveState>) {
  const [state, run, pending] = useActionState(action, undefined);
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => { e.preventDefault(); const fd = new FormData(e.currentTarget); startTransition(() => run(fd)); };
  return { state, pending, onSubmit };
}
function Status({ state }: { state: SaveState }) {
  if (state?.error) return <pre className="whitespace-pre-wrap rounded-lg bg-bad/10 p-2 text-xs text-bad">{state.error}</pre>;
  if (state?.ok) return <p className="rounded-lg bg-ok/10 p-2 text-sm text-ok">✓ {state.ok}</p>;
  return null;
}
function Preview({ text }: { text: string }) {
  if (!text.trim()) return null;
  const p = parseQuestions(text);
  return p.errors.length ? <pre className="whitespace-pre-wrap text-xs text-bad">{p.errors.join("\n")}</pre> : <p className="text-xs text-ok">✓ {p.questions.filter(isScored).length} câu hợp lệ</p>;
}

/** Công cụ trong trang Quản trị → Ngữ pháp: thêm bài tập vào bài có sẵn, trộn bài tập của nhiều bài */
export default function GrammarTools({ lessons, students }: { lessons: Lesson[]; students: { id: string; name: string }[] }) {
  const a = useForm(appendGrammarExercises);
  const m = useForm(createGrammarMix);
  const [text, setText] = useState("");
  const [extra, setExtra] = useState("");
  const [copy, setCopy] = useState(true);
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <form onSubmit={a.onSubmit} className="card space-y-3">
        <h2 className="h2 flex items-center gap-2"><ListPlus size={18} />Thêm bài tập vào bài có sẵn</h2>
        <p className="text-sm text-denim">Không cần nhập lại lý thuyết: chọn bài, dán câu hỏi, câu mới được thêm vào cuối phần bài tập của bài đó.</p>
        <select name="lessonId" className="input" required defaultValue=""><option value="" disabled>Chọn bài ngữ pháp...</option>{lessons.map((l) => <option key={l.id} value={l.id}>{l.title} ({l.count} câu)</option>)}</select>
        <textarea name="exercises" value={text} onChange={(e) => setText(e.target.value)} rows={7} className="input font-mono text-xs" placeholder={"GAP | She ____ (live) here since 2019. | | has lived\nMCQ | I ____ him yesterday. | A. see; B. saw; C. have seen | B | Có 'yesterday' → quá khứ đơn"} />
        <Preview text={text} />
        <QuestionHelp />
        <Status state={a.state} />
        <button disabled={a.pending} className="btn">{a.pending ? "Đang thêm..." : "Thêm vào bài"}</button>
      </form>

      <form onSubmit={m.onSubmit} className="card space-y-3">
        <h2 className="h2 flex items-center gap-2"><Shuffle size={18} />Bài tập tổng hợp nhiều bài</h2>
        <p className="text-sm text-denim">Trộn câu hỏi của nhiều bài ngữ pháp thành 1 bài tập (hiện ở cuối các bài đã chọn và ở trang Luyện tập, nhãn “Ngữ pháp”).</p>
        <input name="title" className="input" placeholder="Tên bài tập, vd: Ôn tập các thì – tổng hợp" required />
        <div className="max-h-48 space-y-1 overflow-auto rounded-lg bg-cloud p-2 text-sm">
          {lessons.map((l) => <label key={l.id} className="flex items-center gap-2"><input type="checkbox" name="lessonIds" value={l.id} />{l.title} <span className="text-xs text-denim">· {l.topic} · {l.count} câu</span></label>)}
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="copy" checked={copy} onChange={(e) => setCopy(e.target.checked)} />Chép câu có sẵn của các bài đã chọn</label>
        {copy && <label className="flex items-center gap-2 text-sm">Mỗi bài lấy ngẫu nhiên <input name="perLesson" type="number" min={0} className="input w-20 py-1" placeholder="tất cả" /> câu (để trống = lấy hết)</label>}
        <div><label className="label">Gõ thêm câu hỏi trộn nhiều chủ điểm (không bắt buộc)</label>
          <textarea name="extra" value={extra} onChange={(e) => setExtra(e.target.value)} rows={4} className="input font-mono text-xs" />
          <Preview text={extra} />
        </div>
        <VisibilityField students={students} visibility="PUBLIC" allowed={[]} />
        <Status state={m.state} />
        <div className="flex flex-wrap items-center gap-3">
          <button disabled={m.pending} className="btn">{m.pending ? "Đang tạo..." : "Tạo bài tập"}</button>
          <Link href="/admin/tests/new?skill=GENERAL&tag=Ng%E1%BB%AF%20ph%C3%A1p" className="link text-sm">Hoặc tự soạn bài tập nhiều part →</Link>
        </div>
      </form>
    </div>
  );
}
