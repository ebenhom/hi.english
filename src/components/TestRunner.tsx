"use client";
import { Timer, Volume2, Highlighter, Lightbulb, CheckCircle2, XCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Question, isCorrect, answerLabel, isScored, numbering, multiScore, marks } from "@/lib/questions";
import type { Section } from "@/lib/sections";
import { submitObjective, useEstimatedBand } from "@/lib/actions/student";
import QuestionList from "./QuestionList";
import ModePicker from "./ModePicker";
import { AttachmentList } from "./FilePicker";
import { useTimer, fmtTime } from "./Timer";
import TtsPlayer from "./TtsPlayer";
import SeekableAudio from "./SeekableAudio";
import ExamAudio from "./ExamAudio";
import ResumePrompt from "./ResumePrompt";
import { useProgress, type Saved } from "./useProgress";
import Confetti from "./Confetti";
import { sfx } from "@/lib/sfx";

type T = { id: string; title: string; exam: string; skill: string; instructions: string | null; timeLimit: number | null; tips: string | null; isPlacement: boolean; sections: Section[] };
type Result = { score: number; total: number; band: number | null; grade: number | null; attemptId: string | null; estimate: number | null; saved: boolean };

type Prog = { mode: "practice" | "exam"; answers: Record<string, string>; flagged: string[]; part: number; elapsed: number };

export default function TestRunner({ test, loggedIn, saved }: { test: T; loggedIn: boolean; saved?: Saved<Prog> }) {
  const prog = useProgress<Prog>(`test:${test.id}`, loggedIn, saved ?? null);
  const [mode, setMode] = useState<"practice" | "exam" | null>(null);
  const [resume, setResume] = useState<Prog | null>(null);
  if (!prog.ready) return null;
  if (!mode && prog.saved?.data?.mode) {
    const d = prog.saved.data;
    const n = Object.values(d.answers ?? {}).filter(Boolean).length;
    return <ResumePrompt summary={`Đã trả lời ${n} câu${d.mode === "exam" ? ` · chế độ thi, đã dùng ${fmtTime(d.elapsed)}` : ""}`} updatedAt={prog.saved.updatedAt}
      onResume={() => { setResume(d); setMode(d.mode); }} onRestart={() => { prog.clear(); clearPlayed(test.id); }} />;
  }
  if (!mode) return <ModePicker title={test.title} info={test.instructions} tips={test.tips} timeLimit={test.timeLimit} onPick={setMode} audio={test.skill === "LISTENING" || test.sections.some((s) => !!s.audioUrl)} />;
  return <Runner test={test} mode={mode} loggedIn={loggedIn} init={resume} prog={prog} />;
}

function Runner({ test, mode, loggedIn, init, prog }: { test: T; mode: "practice" | "exam"; loggedIn: boolean; init: Prog | null; prog: ReturnType<typeof useProgress<Prog>> }) {
  const [answers, setAnswers] = useState<Record<string, string>>(init?.answers ?? {});
  const [flagged, setFlagged] = useState<Set<string>>(new Set(init?.flagged ?? []));
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [part, setPart] = useState(Math.min(init?.part ?? 0, test.sections.length - 1));
  const [usedBand, setUsedBand] = useState(false);
  const passageRef = useRef<HTMLDivElement>(null);
  const isListening = test.skill === "LISTENING";
  const limit = mode === "exam" && test.timeLimit ? test.timeLimit * 60 : null;
  const { elapsed, remaining } = useTimer(limit, () => submit(), !result, init?.elapsed ?? 0);
  // tự lưu tiến trình
  useEffect(() => { if (!result) prog.save({ mode, answers, flagged: [...flagged], part, elapsed }); }, [answers, flagged, part, Math.floor(elapsed / 15)]); // eslint-disable-line
  const sec = test.sections[part];
  const multi = test.sections.length > 1;

  // đánh số câu liên tục qua các part
  const startNo: number[] = [];
  const no: Record<string, { from: number; to: number }> = {};
  let acc = 1;
  for (const s of test.sections) { startNo.push(acc); const r = numbering(s.questions ?? [], acc); Object.assign(no, r.no); acc = r.next; }
  const allQs = test.sections.flatMap((s) => (s.questions ?? []).filter(isScored));
  const answered = (q: Question) => (q.type === "MULTI" ? (answers[q.id] ?? "").split(",").filter(Boolean).length >= marks(q) : !!answers[q.id]);

  async function submit() {
    if (busy || result) return;
    if (!limit || remaining! > 0) {
      const blank = allQs.filter((q) => !answered(q)).length;
      if (blank && !confirm(`Còn ${blank} câu chưa làm. Vẫn nộp bài?`)) return;
    }
    setBusy(true);
    window.speechSynthesis?.cancel();
    const r = await submitObjective({ testId: test.id, answers, durationSec: elapsed, mode });
    setResult(r as Result);
    sfx(r.total && r.score / r.total >= 0.7 ? "finish" : "click");
    prog.clear();
    clearPlayed(test.id);
    setBusy(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function highlight() {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || !passageRef.current?.contains(sel.anchorNode)) return;
    try { sel.getRangeAt(0).surroundContents(document.createElement("mark")); sel.removeAllRanges(); } catch { /* bôi qua nhiều đoạn */ }
  }
  const showPassage = !isListening || !!result;

  return (
    <div className="space-y-4">
      <div className="sticky top-14 z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white/95 p-3 shadow ring-1 ring-powder backdrop-blur">
        <div className="font-semibold">{test.title} <span className="badge ml-1">{mode === "exam" ? "Exam" : "Practice"}</span></div>
        <div className="flex items-center gap-3">
          <span className={`font-mono text-lg font-bold ${remaining != null && remaining < 300 ? "text-bad" : ""}`}><Timer size={18} className="mr-1 inline" />{fmtTime(remaining ?? elapsed)}</span>
          {!result && <button onClick={submit} disabled={busy} className="btn">{busy ? "Đang chấm..." : "Nộp bài"}</button>}
        </div>
      </div>

      {result && (
        <div className="rounded-2xl bg-midnight p-6 text-center text-white">
          <div className="text-sm text-ocean">Kết quả</div>
          <Confetti fire={result.total > 0 && result.score / result.total >= 0.7 ? 1 : false} />
          <div className="fx-pop text-4xl font-bold">{result.score}/{result.total} câu · {result.band != null ? `Band ${result.band.toFixed(1)}` : `${result.grade ?? 0}/10 điểm`}</div>
          {result.estimate != null && (
            <div className="mt-3">
              <p className="text-lg">Band ước tính của bạn: <b>{result.estimate.toFixed(1)}</b></p>
              {result.saved && (usedBand
                ? <p className="mt-1 text-sm text-powder">Đã lưu làm band hiện tại. <Link href="/goals" className="underline">Đặt mục tiêu tiếp →</Link></p>
                : <button className="mt-2 rounded-lg bg-white px-4 py-1.5 text-sm font-semibold text-midnight" onClick={async () => { await useEstimatedBand(result.estimate!); setUsedBand(true); }}>Dùng làm band hiện tại</button>)}
            </div>
          )}
          <p className="mt-2 text-sm text-powder">
            {result.saved ? <>Câu sai đã lưu vào <Link href="/mistakes" className="underline">Sổ lỗi sai</Link>. </> : <><Link href="/login" className="underline">Đăng nhập</Link> để lưu kết quả và theo dõi tiến độ. </>}
            Xem đáp án và giải thích ở cuối trang.
          </p>
        </div>
      )}

      {multi && (
        <div className="flex flex-wrap gap-2">
          {test.sections.map((s, i) => {
            const qs = (s.questions ?? []).filter(isScored);
            const done = qs.filter(answered).length;
            return (
              <button key={s.id} onClick={() => setPart(i)} className={`rounded-lg px-3 py-1.5 text-sm ${i === part ? "bg-midnight text-white" : "bg-white ring-1 ring-powder hover:bg-powder"}`}>
                {s.title || `Part ${i + 1}`} <span className="text-xs opacity-70">({done}/{qs.length})</span>
              </button>
            );
          })}
        </div>
      )}

      {sec.instructions && <p className="text-sm font-semibold text-denim">{sec.instructions}</p>}

      {isListening && !sec.audioUrl && sec.passage && (
        <div className="card space-y-2">
          <div className="flex items-center gap-2 text-sm font-semibold"><Volume2 size={16} className="text-denim" />Máy đọc transcript <span className="font-normal text-denim">(part này chưa có file audio)</span></div>
          <TtsPlayer key={sec.id + (mode === "exam" && !result ? "x" : "")} text={sec.passage} defaultAccent={sec.accent ?? "en-GB"} exam={mode === "exam" && !result} playedKey={`hi-played:${test.id}:${sec.id}`} />
        </div>
      )}
      {sec.audioUrl && (
        <div className="card">
          {mode === "exam" && !result
            ? <ExamAudio key={sec.audioUrl} src={sec.audioUrl} playedKey={`hi-played:${test.id}:${sec.id}`} />
            : <SeekableAudio key={sec.audioUrl} src={sec.audioUrl} noDownload />}
        </div>
      )}
      {(sec.files?.length || sec.links?.length) ? <div className="card"><AttachmentList files={sec.files} links={sec.links} /></div> : null}

      <div className={`grid gap-4 ${(showPassage && sec.passage) || sec.imageUrl ? "lg:grid-cols-2" : ""}`}>
        {((showPassage && sec.passage) || sec.imageUrl) && (
          <div className="card lg:sticky lg:top-32 lg:max-h-[75vh] lg:overflow-auto">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="h2">{isListening ? (showPassage && sec.passage ? "Transcript" : "Hình ảnh") : sec.passage ? "Bài đọc" : "Hình ảnh"}</h2>
              {!isListening && sec.passage && <button onClick={highlight} className="btn-secondary btn-sm"><Highlighter size={14} />Tô sáng đoạn đã chọn</button>}
            </div>
            {sec.imageUrl && <img src={sec.imageUrl} alt="" className="mb-3 rounded-lg" />}
            {showPassage && <div key={sec.id} ref={passageRef} className="passage whitespace-pre-line text-[15px] leading-7">{sec.passage}</div>}
          </div>
        )}
        <div className="card">
          <QuestionList
            questions={sec.questions ?? []}
            start={startNo[part]}
            answers={answers}
            setAnswer={(id, v) => setAnswers((a) => ({ ...a, [id]: v }))}
            reviewed={!!result}
            hideExplain
            flagged={flagged}
            toggleFlag={(id) => setFlagged((f) => { const n = new Set(f); n.has(id) ? n.delete(id) : n.add(id); return n; })}
          />
          {multi && part < test.sections.length - 1 && <button onClick={() => { setPart(part + 1); window.scrollTo({ top: 0 }); }} className="btn-secondary mt-4 w-full">Sang {test.sections[part + 1].title || `Part ${part + 2}`} →</button>}
        </div>
      </div>

      {!result && (
        <div className="card">
          <p className="mb-2 text-xs text-denim">Bảng câu hỏi: xanh = đã làm, vàng = đánh dấu xem lại. Bấm số để chuyển tới câu đó.</p>
          <div className="flex flex-wrap gap-1.5">
            {test.sections.map((s, pi) => (s.questions ?? []).filter(isScored).map((q) => (
              <button key={q.id} onClick={() => { setPart(pi); setTimeout(() => document.getElementById(`q-${q.id}`)?.scrollIntoView({ block: "center" }), 50); }}
                className={`grid h-8 min-w-8 place-items-center rounded-md px-1 text-xs font-semibold ${flagged.has(q.id) ? "bg-warn text-white" : answered(q) ? "bg-denim text-white" : "bg-cloud"}`}>{no[q.id].from === no[q.id].to ? no[q.id].from : `${no[q.id].from}–${no[q.id].to}`}</button>
            )))}
          </div>
        </div>
      )}

      {result && (
        <div className="card overflow-x-auto">
          <h2 className="h2 mb-3">Đáp án và giải thích</h2>
          {test.sections.map((s, pi) => {
            const qs = (s.questions ?? []).filter(isScored);
            if (!qs.length) return null;
            return (
              <div key={s.id} className="mb-4">
                {multi && <h3 className="mb-2 font-bold">{s.title || `Part ${pi + 1}`}</h3>}
                <table className="table">
                  <thead><tr><th>#</th><th>Câu hỏi</th><th>Bạn trả lời</th><th>Đáp án đúng</th></tr></thead>
                  <tbody>
                    {qs.map((q: Question) => {
                      const ok = isCorrect(q, answers[q.id]);
                      const part = q.type === "MULTI" && !ok && multiScore(q, answers[q.id]) > 0;
                      return (
                        <tr key={q.id} className={ok ? "" : "bg-bad/5"}>
                          <td className="whitespace-nowrap">{ok ? <CheckCircle2 size={14} className="mr-1 inline text-ok" /> : <XCircle size={14} className={`mr-1 inline ${part ? "text-warn" : "text-bad"}`} />}{no[q.id].from === no[q.id].to ? no[q.id].from : `${no[q.id].from}–${no[q.id].to}`}</td>
                          <td className="max-w-md">{q.prompt}{q.explanation && <div className="mt-1 flex gap-1 text-xs text-denim"><Lightbulb size={13} className="shrink-0" />{q.explanation}</div>}</td>
                          <td className={ok ? "text-ok" : "text-bad"}>{answerLabel(q, answers[q.id])}</td>
                          <td className="font-semibold">{answerLabel(q, q.answer?.split("/")[0])}{q.answer?.includes("/") && <div className="text-xs font-normal text-denim">Chấp nhận: {q.answer.split("/").join(", ")}</div>}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/** Xoá dấu "đã nghe" của chế độ thi để lần làm sau được nghe lại */
function clearPlayed(testId: string) {
  try { Object.keys(sessionStorage).filter((k) => k.startsWith(`hi-played:${testId}:`)).forEach((k) => sessionStorage.removeItem(k)); } catch {}
}
