"use client";
import { useState } from "react";
import { gradeAttempt } from "@/lib/actions/admin";
import { WRITING_CRITERIA, SPEAKING_CRITERIA, roundIelts } from "@/lib/band";

const BANDS = Array.from({ length: 19 }, (_, i) => i * 0.5);

export default function GradeForm({ attemptId, skill, exam, grade, criteria, feedback, band, templates }: { attemptId: string; skill: string; exam: string; grade: number | null; criteria: Record<string, number>; feedback: string; band: number | null; templates: string[] }) {
  const crit = skill === "SPEAKING" ? SPEAKING_CRITERIA : WRITING_CRITERIA;
  const [vals, setVals] = useState<Record<string, string>>(Object.fromEntries(crit.map((c) => [c.key, criteria[c.key]?.toString() ?? ""])));
  const [fb, setFb] = useState(feedback);
  const nums = Object.values(vals).filter((v) => v !== "").map(Number);
  const auto = nums.length ? roundIelts(nums.reduce((a, b) => a + b, 0) / nums.length) : null;
  return (
    <form action={gradeAttempt.bind(null, attemptId)} className="card space-y-3">
      {exam !== "IELTS" ? (
        <div>
          <h2 className="h2 mb-2">Chấm điểm (thang 10)</h2>
          <input name="grade" type="number" step="0.5" min="0" max="10" defaultValue={grade ?? ""} className="input w-32" placeholder="vd: 7.5" />
        </div>
      ) : (<>
      <h2 className="h2">Chấm theo 4 tiêu chí IELTS</h2>
      {crit.map((c) => (
        <div key={c.key} className="flex items-center justify-between gap-2">
          <label className="text-sm">{c.label}</label>
          <select name={`c_${c.key}`} value={vals[c.key]} onChange={(e) => setVals({ ...vals, [c.key]: e.target.value })} className="input w-24">
            <option value="">–</option>
            {BANDS.map((b) => <option key={b} value={b}>{b.toFixed(1)}</option>)}
          </select>
        </div>
      ))}
      <div className="flex items-center justify-between rounded-xl bg-cloud p-3">
        <span className="text-sm">Band tổng (tự tính: <b>{auto?.toFixed(1) ?? "–"}</b>)</span>
        <input name="band" type="number" step="0.5" min="0" max="9" defaultValue={band && band !== auto ? band : ""} placeholder="Ghi đè" className="input w-24" />
      </div>
      </>)}
      <div>
        <label className="label">Nhận xét</label>
        <textarea name="feedback" value={fb} onChange={(e) => setFb(e.target.value)} rows={10} className="input" placeholder="Điểm mạnh, lỗi cần sửa, gợi ý viết lại câu..." />
      </div>
      {templates.length > 0 && (
        <div>
          <p className="mb-1 text-xs font-semibold text-denim">Nhận xét mẫu (bấm để chèn)</p>
          <div className="flex flex-wrap gap-1.5">
            {templates.map((t) => <button type="button" key={t} onClick={() => setFb((f) => (f ? f + "\n" : "") + "• " + t)} className="rounded-lg bg-cloud px-2 py-1 text-left text-xs hover:bg-powder">{t}</button>)}
          </div>
        </div>
      )}
      <button className="btn w-full">Lưu điểm và gửi nhận xét</button>
    </form>
  );
}
