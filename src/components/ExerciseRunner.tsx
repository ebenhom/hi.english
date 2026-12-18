"use client";
import { useState } from "react";
import { Question } from "@/lib/questions";
import { submitObjective } from "@/lib/actions/student";
import QuestionList from "./QuestionList";

export default function ExerciseRunner({ questions, grammarLessonId }: { questions: Question[]; grammarLessonId: string }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{ score: number; total: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [start, setStart] = useState(Date.now());
  if (!questions.length) return <p className="muted">Bài này chưa có bài tập.</p>;
  async function submit() {
    setBusy(true);
    const r = await submitObjective({ grammarLessonId, answers, durationSec: Math.round((Date.now() - start) / 1000), mode: "practice" });
    setResult(r);
    setBusy(false);
  }
  return (
    <div>
      {result && (
        <div className={`mb-4 rounded-xl p-3 text-center font-semibold ${result.score / result.total >= 0.8 ? "bg-ok/15 text-ok" : "bg-warn/20"}`}>
          {result.score}/{result.total} câu đúng {result.score / result.total >= 0.8 ? "· Đã vững chủ điểm này!" : "· Cần đạt 80% để vững"}
        </div>
      )}
      <QuestionList questions={questions} answers={answers} setAnswer={(id, v) => setAnswers({ ...answers, [id]: v })} reviewed={!!result} />
      {result ? (
        <button className="btn-secondary mt-4 w-full" onClick={() => { setAnswers({}); setResult(null); setStart(Date.now()); }}>Làm lại</button>
      ) : (
        <button className="btn mt-4 w-full" disabled={busy} onClick={submit}>{busy ? "Đang chấm..." : "Nộp bài"}</button>
      )}
      {result && <p className="mt-2 text-center text-xs text-denim">Câu sai đã được lưu vào Sổ lỗi sai.</p>}
    </div>
  );
}
