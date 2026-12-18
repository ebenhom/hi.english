"use client";
import { Flag, Lightbulb } from "lucide-react";
import { Question, fixedOptions, isCorrect } from "@/lib/questions";

export default function QuestionList({
  questions, answers, setAnswer, reviewed, flagged, toggleFlag, start = 1, hideExplain,
}: {
  start?: number;
  hideExplain?: boolean;
  questions: Question[];
  answers: Record<string, string>;
  setAnswer: (id: string, v: string) => void;
  reviewed?: boolean;
  flagged?: Set<string>;
  toggleFlag?: (id: string) => void;
}) {
  let n = start - 1;
  return (
    <div className="space-y-4">
      {questions.map((q) => {
        if (q.type === "HEADER") return <h3 key={q.id} className="mt-2 rounded-lg bg-powder px-3 py-2 text-sm font-bold">{q.prompt}</h3>;
        n++;
        const opts = q.options ?? fixedOptions(q.type);
        const correct = reviewed ? isCorrect(q, answers[q.id]) : null;
        return (
          <div key={q.id} id={`q-${q.id}`} className={`rounded-xl p-3 ring-1 ${reviewed ? (correct ? "bg-ok/5 ring-ok/40" : "bg-bad/5 ring-bad/40") : "ring-powder"}`}>
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm"><b className="mr-1">{n}.</b>{q.prompt}</p>
              {toggleFlag && !reviewed && (
                <button type="button" onClick={() => toggleFlag(q.id)} className={`shrink-0 text-xs ${flagged?.has(q.id) ? "text-warn" : "text-ocean"}`} title="Đánh dấu xem lại"><Flag size={15} fill={flagged?.has(q.id) ? "currentColor" : "none"} /></button>
              )}
            </div>
            <div className="mt-2">
              {q.type === "MATCH" ? (
                <select className="input max-w-sm" value={answers[q.id] ?? ""} onChange={(e) => setAnswer(q.id, e.target.value)} disabled={reviewed}>
                  <option value="">— Chọn —</option>
                  {opts?.map((o) => <option key={o.key} value={o.key}>{o.key}. {o.text}</option>)}
                </select>
              ) : opts ? (
                <div className="flex flex-wrap gap-2">
                  {opts.map((o) => (
                    <label key={o.key} className={`flex cursor-pointer items-center gap-2 rounded-lg px-3 py-1.5 text-sm ring-1 ${answers[q.id] === o.key ? "bg-midnight text-white ring-midnight" : "ring-powder hover:bg-cloud"}`}>
                      <input type="radio" className="hidden" name={q.id} checked={answers[q.id] === o.key} onChange={() => setAnswer(q.id, o.key)} disabled={reviewed} />
                      {q.type === "MCQ" ? <><b>{o.key}.</b> {o.text}</> : o.text}
                    </label>
                  ))}
                </div>
              ) : (
                <input className="input max-w-md" value={answers[q.id] ?? ""} onChange={(e) => setAnswer(q.id, e.target.value)} disabled={reviewed} placeholder={q.type === "REWRITE" ? "Viết câu của bạn..." : "Câu trả lời"} autoComplete="off" />
              )}
            </div>
            {reviewed && (
              <div className="mt-2 text-sm">
                {!hideExplain && !correct && <p className="text-bad">Đáp án đúng: <b>{q.answer?.split("/").join(" / ")}</b></p>}
                {!hideExplain && q.explanation && <p className="flex gap-1.5 text-denim"><Lightbulb size={16} className="mt-0.5 shrink-0" />{q.explanation}</p>}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
