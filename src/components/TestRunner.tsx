"use client";
import { Timer, Volume2, Square, Highlighter, Lightbulb, CheckCircle2, XCircle } from "lucide-react";
import { useRef, useState } from "react";
import Link from "next/link";
import { Question, isCorrect, answerLabel } from "@/lib/questions";
import type { Section } from "@/lib/sections";
import { submitObjective, useEstimatedBand } from "@/lib/actions/student";
import QuestionList from "./QuestionList";
import ModePicker from "./ModePicker";
import { AttachmentList } from "./FilePicker";
import { useTimer, fmtTime } from "./Timer";

type T = { id: string; title: string; exam: string; skill: string; instructions: string | null; timeLimit: number | null; tips: string | null; isPlacement: boolean; sections: Section[] };
type Result = { score: number; total: number; band: number | null; grade: number | null; attemptId: string | null; estimate: number | null; saved: boolean };

function ttsPlay(text: string) {
  const synth = window.speechSynthesis;
  if (!synth) return;
  synth.cancel();
  const voices = synth.getVoices().filter((v) => v.lang.startsWith("en"));
  const speakers: Record<string, SpeechSynthesisVoice | undefined> = {};
  text.split(/\n+/).forEach((line) => {
    const m = line.match(/^([A-Z][\w ]{0,20}):\s*(.*)$/);
    const who = m ? m[1] : "_";
    if (!(who in speakers)) speakers[who] = voices[Object.keys(speakers).length % Math.max(1, voices.length)];
    const u = new SpeechSynthesisUtterance(m ? m[2] : line);
    u.lang = "en-GB"; u.rate = 0.95;
    if (speakers[who]) u.voice = speakers[who]!;
    synth.speak(u);
  });
}

export default function TestRunner({ test, loggedIn }: { test: T; loggedIn: boolean }) {
  const [mode, setMode] = useState<"practice" | "exam" | null>(null);
  if (!mode) return <ModePicker title={test.title} info={test.instructions} tips={test.tips} timeLimit={test.timeLimit} onPick={setMode} />;
  return <Runner test={test} mode={mode} loggedIn={loggedIn} />;
}

function Runner({ test, mode, loggedIn }: { test: T; mode: "practice" | "exam"; loggedIn: boolean }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [flagged, setFlagged] = useState<Set<string>>(new Set());
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [part, setPart] = useState(0);
  const [usedBand, setUsedBand] = useState(false);
  const passageRef = useRef<HTMLDivElement>(null);
  const isListening = test.skill === "LISTENING";
  const limit = mode === "exam" && test.timeLimit ? test.timeLimit * 60 : null;
  const { elapsed, remaining } = useTimer(limit, () => submit(), !result);
  const sec = test.sections[part];
  const multi = test.sections.length > 1;

  // đánh số câu liên tục qua các part
  const startNo: number[] = [];
  let acc = 1;
  for (const s of test.sections) { startNo.push(acc); acc += (s.questions ?? []).filter((q) => q.type !== "HEADER").length; }
  const allQs = test.sections.flatMap((s) => (s.questions ?? []).filter((q) => q.type !== "HEADER"));

  async function submit() {
    if (busy || result) return;
    if (!limit || remaining! > 0) {
      const blank = allQs.filter((q) => !answers[q.id]).length;
      if (blank && !confirm(`Còn ${blank} câu chưa làm. Vẫn nộp bài?`)) return;
    }
    setBusy(true);
    window.speechSynthesis?.cancel();
    const r = await submitObjective({ testId: test.id, answers, durationSec: elapsed, mode });
    setResult(r as Result);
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
          <div className="text-4xl font-bold">{result.score}/{result.total} câu · {result.band != null ? `Band ${result.band.toFixed(1)}` : `${result.grade ?? 0}/10 điểm`}</div>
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
            const qs = (s.questions ?? []).filter((q) => q.type !== "HEADER");
            const done = qs.filter((q) => answers[q.id]).length;
            return (
              <button key={s.id} onClick={() => setPart(i)} className={`rounded-lg px-3 py-1.5 text-sm ${i === part ? "bg-midnight text-white" : "bg-white ring-1 ring-powder hover:bg-powder"}`}>
                {s.title || `Part ${i + 1}`} <span className="text-xs opacity-70">({done}/{qs.length})</span>
              </button>
            );
          })}
        </div>
      )}

      {sec.instructions && <p className="text-sm font-semibold text-denim">{sec.instructions}</p>}

      {isListening && !sec.audioUrl && sec.passage && !result && (
        <div className="card flex flex-wrap items-center gap-3">
          <button className="btn" onClick={() => ttsPlay(sec.passage!)}><Volume2 size={16} />Nghe bằng giọng đọc máy</button>
          <button className="btn-secondary" onClick={() => window.speechSynthesis?.cancel()}><Square size={14} />Dừng</button>
          <span className="text-xs text-denim">Part này chưa có file audio, máy sẽ đọc transcript.</span>
        </div>
      )}
      {sec.audioUrl && (
        <div className="card">
          <audio key={sec.audioUrl} controls src={sec.audioUrl} className="w-full" controlsList="nodownload" />
          {mode === "exam" && !result && <p className="mt-1 text-xs text-denim">Chế độ thi: hãy chỉ nghe 1 lần như thi thật.</p>}
        </div>
      )}
      {(sec.files?.length || sec.links?.length) ? <div className="card"><AttachmentList files={sec.files} links={sec.links} /></div> : null}

      <div className={`grid gap-4 ${showPassage && (sec.passage || sec.imageUrl) ? "lg:grid-cols-2" : ""}`}>
        {showPassage && (sec.passage || sec.imageUrl) && (
          <div className="card lg:sticky lg:top-32 lg:max-h-[75vh] lg:overflow-auto">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="h2">{isListening ? "Transcript" : "Bài đọc"}</h2>
              {!isListening && <button onClick={highlight} className="btn-secondary btn-sm"><Highlighter size={14} />Tô sáng đoạn đã chọn</button>}
            </div>
            {sec.imageUrl && <img src={sec.imageUrl} alt="" className="mb-3 rounded-lg" />}
            <div key={sec.id} ref={passageRef} className="passage whitespace-pre-line text-[15px] leading-7">{sec.passage}</div>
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
            {test.sections.map((s, pi) => (s.questions ?? []).filter((q) => q.type !== "HEADER").map((q, k) => (
              <button key={q.id} onClick={() => { setPart(pi); setTimeout(() => document.getElementById(`q-${q.id}`)?.scrollIntoView({ block: "center" }), 50); }}
                className={`grid h-8 w-8 place-items-center rounded-md text-xs font-semibold ${flagged.has(q.id) ? "bg-warn text-white" : answers[q.id] ? "bg-denim text-white" : "bg-cloud"}`}>{startNo[pi] + k}</button>
            )))}
          </div>
        </div>
      )}

      {result && (
        <div className="card overflow-x-auto">
          <h2 className="h2 mb-3">Đáp án và giải thích</h2>
          {test.sections.map((s, pi) => {
            const qs = (s.questions ?? []).filter((q) => q.type !== "HEADER");
            if (!qs.length) return null;
            return (
              <div key={s.id} className="mb-4">
                {multi && <h3 className="mb-2 font-bold">{s.title || `Part ${pi + 1}`}</h3>}
                <table className="table">
                  <thead><tr><th>#</th><th>Câu hỏi</th><th>Bạn trả lời</th><th>Đáp án đúng</th></tr></thead>
                  <tbody>
                    {qs.map((q: Question, k) => {
                      const ok = isCorrect(q, answers[q.id]);
                      return (
                        <tr key={q.id} className={ok ? "" : "bg-bad/5"}>
                          <td className="whitespace-nowrap">{ok ? <CheckCircle2 size={14} className="mr-1 inline text-ok" /> : <XCircle size={14} className="mr-1 inline text-bad" />}{startNo[pi] + k}</td>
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
