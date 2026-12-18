"use client";
import { Flag, Lightbulb } from "lucide-react";
import { Question, fixedOptions, isCorrect, numbering, marks } from "@/lib/questions";

type Props = {
  start?: number;
  hideExplain?: boolean;
  questions: Question[];
  answers: Record<string, string>;
  setAnswer: (id: string, v: string) => void;
  reviewed?: boolean;
  flagged?: Set<string>;
  toggleFlag?: (id: string) => void;
};

const numLabel = (r?: { from: number; to: number }) => (r ? (r.from === r.to ? `${r.from}` : `${r.from}–${r.to}`) : "");

export default function QuestionList(props: Props) {
  const { questions, answers, setAnswer, reviewed, flagged, toggleFlag, start = 1, hideExplain } = props;
  const { no } = numbering(questions, start);
  const byId = Object.fromEntries(questions.map((q) => [q.id, q]));
  return (
    <div className="space-y-4">
      {questions.map((q) => {
        if (q.type === "HEADER") return <h3 key={q.id} className="mt-2 rounded-lg bg-powder px-3 py-2 text-sm font-bold">{q.prompt}</h3>;
        if (q.type === "CLOZE") return <Cloze key={q.id} q={q} byId={byId} no={no} {...props} />;
        if (q.group) return null; // đã hiện trong đoạn văn
        const opts = q.options ?? fixedOptions(q.type);
        const correct = reviewed ? isCorrect(q, answers[q.id]) : null;
        const chosen = (answers[q.id] ?? "").split(",").filter(Boolean);
        return (
          <div key={q.id} id={`q-${q.id}`} className={`rounded-xl p-3 ring-1 ${reviewed ? (correct ? "bg-ok/5 ring-ok/40" : "bg-bad/5 ring-bad/40") : "ring-powder"}`}>
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm"><b className="mr-1">{numLabel(no[q.id])}.</b>{q.prompt}{q.type === "MULTI" && <span className="ml-1 text-xs text-denim">(chọn {marks(q)} đáp án)</span>}</p>
              {toggleFlag && !reviewed && (
                <button type="button" onClick={() => toggleFlag(q.id)} className={`shrink-0 text-xs ${flagged?.has(q.id) ? "text-warn" : "text-ocean"}`} title="Đánh dấu xem lại"><Flag size={15} fill={flagged?.has(q.id) ? "currentColor" : "none"} /></button>
              )}
            </div>
            <div className="mt-2">
              {q.type === "MATCH" ? (
                <select className="input max-w-sm" value={answers[q.id] ?? ""} onChange={(e) => setAnswer(q.id, e.target.value)} disabled={reviewed}>
                  <option value="">— Chọn —</option>
                  {opts?.map((o) => <option key={o.key} value={o.key}>{o.text === o.key ? o.key : `${o.key}. ${o.text}`}</option>)}
                </select>
              ) : q.type === "MULTI" ? (
                <div className="flex flex-col gap-1.5">
                  {opts?.map((o) => {
                    const on = chosen.includes(o.key);
                    return (
                      <label key={o.key} className={`flex cursor-pointer items-center gap-2 rounded-lg px-3 py-1.5 text-sm ring-1 ${on ? "bg-midnight text-white ring-midnight" : "ring-powder hover:bg-cloud"}`}>
                        <input type="checkbox" className="sr-only" checked={on} disabled={reviewed}
                          onChange={() => {
                            let next = on ? chosen.filter((k) => k !== o.key) : [...chosen, o.key];
                            if (next.length > marks(q)) next = next.slice(1); // giữ đúng số đáp án được chọn
                            setAnswer(q.id, next.sort().join(","));
                          }} />
                        <b>{o.key}.</b> {o.text}
                      </label>
                    );
                  })}
                </div>
              ) : opts ? (
                <div className="flex flex-wrap gap-2">
                  {opts.map((o) => (
                    <label key={o.key} className={`flex cursor-pointer items-center gap-2 rounded-lg px-3 py-1.5 text-sm ring-1 ${answers[q.id] === o.key ? "bg-midnight text-white ring-midnight" : "ring-powder hover:bg-cloud"}`}>
                      <input type="radio" className="sr-only" name={q.id} checked={answers[q.id] === o.key} onChange={() => setAnswer(q.id, o.key)} disabled={reviewed} />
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

/** Đoạn văn / ghi chú / bảng có chỗ trống điền trực tiếp */
function Cloze({ q, byId, no, answers, setAnswer, reviewed, hideExplain }: Props & { q: Question; byId: Record<string, Question>; no: Record<string, { from: number; to: number }> }) {
  const lines = (q.text ?? "").split("\n");
  const blank = (id: string) => {
    const b = byId[id];
    if (!b) return null;
    const val = answers[id] ?? "";
    const ok = reviewed ? isCorrect(b, val) : null;
    const cls = reviewed ? (ok ? "ring-ok bg-ok/10" : "ring-bad bg-bad/10") : "ring-ocean bg-white";
    return (
      <span key={id} id={`q-${id}`} className="mx-0.5 inline-flex items-center gap-1 align-baseline">
        <b className="text-xs text-denim">{no[id]?.from}</b>
        {b.options ? (
          <select value={val} disabled={reviewed} onChange={(e) => setAnswer(id, e.target.value)} className={`rounded-md px-1.5 py-0.5 text-sm ring-1 ${cls}`}>
            <option value="">—</option>
            {b.options.map((o) => <option key={o.key} value={o.key}>{o.key}</option>)}
          </select>
        ) : (
          <input value={val} disabled={reviewed} onChange={(e) => setAnswer(id, e.target.value)} autoComplete="off" className={`w-32 rounded-md px-2 py-0.5 text-sm ring-1 ${cls}`} />
        )}
        {reviewed && !ok && !hideExplain && <span className="text-xs font-semibold text-ok">({b.answer?.split("/")[0]})</span>}
      </span>
    );
  };
  const render = (str: string) => str.split(/(\[\[[^\]]+\]\])/g).map((part, i) => {
    const m = part.match(/^\[\[([^\]]+)\]\]$/);
    return m ? blank(m[1]) : <span key={i}>{part}</span>;
  });
  // gom các dòng bắt đầu bằng | thành bảng
  const blocks: { table?: string[][]; line?: string }[] = [];
  for (const l of lines) {
    if (/^\s*\|/.test(l)) {
      const cells = l.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
      if (cells.every((c) => /^:?-{2,}:?$/.test(c))) continue; // dòng kẻ của bảng markdown
      const last = blocks[blocks.length - 1];
      if (last?.table) last.table.push(cells); else blocks.push({ table: [cells] });
    } else blocks.push({ line: l });
  }
  return (
    <div className="rounded-xl p-3 ring-1 ring-powder">
      {q.prompt && <p className="mb-2 text-sm font-semibold text-denim">{q.prompt}</p>}
      {q.options && (
        <div className="mb-3 grid gap-1 rounded-lg bg-cloud p-2 text-sm sm:grid-cols-2">
          {q.options.map((o) => <span key={o.key}><b>{o.key}</b> {o.text}</span>)}
        </div>
      )}
      <div className="space-y-1 text-[15px] leading-8">
        {blocks.map((b, i) => b.table ? (
          <div key={i} className="overflow-x-auto">
            <table className="my-2 w-full border-collapse text-sm">
              <tbody>{b.table.map((row, r) => (
                <tr key={r}>{row.map((c, k) => r === 0 ? <th key={k} className="border border-powder bg-powder/50 px-2 py-1 text-left">{render(c)}</th> : <td key={k} className="border border-powder px-2 py-1">{render(c)}</td>)}</tr>
              ))}</tbody>
            </table>
          </div>
        ) : b.line!.trim() === "" ? <div key={i} className="h-2" /> : (
          <p key={i} className={/^\s*[-*•]/.test(b.line!) ? "pl-4" : ""}>{render(b.line!.replace(/^\s*[-*]\s*/, "• "))}</p>
        ))}
      </div>
    </div>
  );
}
