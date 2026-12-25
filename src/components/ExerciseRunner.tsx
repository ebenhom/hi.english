"use client";
import { useEffect, useState } from "react";
import { Question, isScored } from "@/lib/questions";
import { submitObjective } from "@/lib/actions/student";
import QuestionList from "./QuestionList";
import ResumePrompt from "./ResumePrompt";
import { useProgress, type Saved } from "./useProgress";
import Confetti from "./Confetti";
import { sfx } from "@/lib/sfx";

type GProg = { answers: Record<string, string> };

export default function ExerciseRunner({ questions, grammarLessonId, loggedIn = false, saved = null }: { questions: Question[]; grammarLessonId: string; loggedIn?: boolean; saved?: Saved<GProg> }) {
  const prog = useProgress<GProg>(`grammar:${grammarLessonId}`, loggedIn, saved);
  const [asked, setAsked] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{ score: number; total: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [start, setStart] = useState(Date.now());
  useEffect(() => { if (asked && !result) prog.save({ answers }); }, [answers]); // eslint-disable-line
  if (!questions.length) return <p className="muted">Bài này chưa có bài tập.</p>;
  if (!prog.ready) return null;
  const savedN = Object.values(prog.saved?.data?.answers ?? {}).filter(Boolean).length;
  if (!asked && prog.saved && savedN > 0) {
    return <ResumePrompt summary={`Đã làm ${savedN}/${questions.filter(isScored).length} câu`} updatedAt={prog.saved.updatedAt}
      onResume={() => { setAnswers(prog.saved!.data.answers); setAsked(true); }} onRestart={() => { prog.clear(); setAsked(true); }} />;
  }
  if (!asked) setAsked(true);
  async function submit() {
    setBusy(true);
    const r = await submitObjective({ grammarLessonId, answers, durationSec: Math.round((Date.now() - start) / 1000), mode: "practice" });
    setResult(r);
    sfx(r.total && r.score / r.total >= 0.8 ? "finish" : "click");
    prog.clear();
    setBusy(false);
  }
  return (
    <div>
      {result && (
        <div className={`fx-pop mb-4 rounded-xl p-3 text-center font-semibold ${result.score / result.total >= 0.8 ? "bg-ok/15 text-ok" : "bg-warn/20"}`}>
          <Confetti fire={result.score / result.total >= 0.8 ? 1 : false} />
          {result.score}/{result.total} câu đúng {result.score / result.total >= 0.8 ? "· Đã vững chủ điểm này!" : "· Cần đạt 80% để vững"}
        </div>
      )}
      <QuestionList questions={questions} answers={answers} setAnswer={(id, v) => setAnswers((a) => ({ ...a, [id]: v }))} reviewed={!!result} />
      {result ? (
        <button className="btn-secondary mt-4 w-full" onClick={() => { setAnswers({}); setResult(null); setStart(Date.now()); }}>Làm lại</button>
      ) : (
        <button className="btn mt-4 w-full" disabled={busy} onClick={submit}>{busy ? "Đang chấm..." : "Nộp bài"}</button>
      )}
      {result && <p className="mt-2 text-center text-xs text-denim">{loggedIn ? "Câu sai đã được lưu vào Sổ lỗi sai." : "Đăng nhập để lưu câu sai vào Sổ lỗi sai và theo dõi tiến độ."}</p>}
    </div>
  );
}
