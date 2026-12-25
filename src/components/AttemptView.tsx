import { Hourglass, Lightbulb } from "lucide-react";
import { fmtBand, WRITING_CRITERIA, SPEAKING_CRITERIA } from "@/lib/band";
import { Question, isCorrect, answerLabel, isScored, numbering } from "@/lib/questions";
import { getSections, Section, Attachment } from "@/lib/sections";
import type { Response } from "@/lib/actions/student";
import { AttachmentList } from "./FilePicker";
import SeekableAudio from "./SeekableAudio";

export default function AttemptView({ a, forAdmin = false, onlyWrong = false, wrongHref, allHref }: { a: any; forAdmin?: boolean; onlyWrong?: boolean; wrongHref?: string; allHref?: string }) {
  const qs: Question[] = (a.test?.questions ?? a.grammarLesson?.exercises ?? []) as Question[];
  const answers = (a.answers ?? {}) as Record<string, string>;
  const { no } = numbering(qs);
  const criteria = (a.criteria ?? {}) as Record<string, number>;
  const crit = a.skill === "SPEAKING" ? SPEAKING_CRITERIA : WRITING_CRITERIA;
  const score = a.band != null ? fmtBand(a.band) : a.grade != null ? `${a.grade}/10` : "–";
  const isIelts = a.test?.exam === "IELTS";
  const sections: Section[] = a.test ? getSections(a.test) : [];
  const responses = (Array.isArray(a.responses) ? a.responses : []) as Response[];
  const attachments = (Array.isArray(a.attachments) ? a.attachments : []) as Attachment[];
  const links = (Array.isArray(a.links) ? a.links : []) as string[];
  const sampleAnswers = sections.filter((x) => x.sampleAnswer);
  const audio = a.audioUrl || (a.audioMime ? `/api/audio/${a.id}` : null);
  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="h1">{a.test?.title ?? a.grammarLesson?.title ?? "Bài làm"}</h1>
          <p className="muted">{new Date(a.createdAt).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}{a.durationSec ? ` · ${Math.round(a.durationSec / 60)} phút` : ""}{a.mode === "exam" ? " · Exam" : ""}</p>
        </div>
        <div className="rounded-2xl bg-midnight px-6 py-3 text-center text-white">
          <div className="text-xs text-ocean">{a.status === "SUBMITTED" ? "Đang chờ chấm" : a.band != null ? "Band" : "Điểm"}</div>
          <div className="text-3xl font-bold">{a.status === "SUBMITTED" ? <Hourglass className="mx-auto" size={28} /> : score}</div>
          {a.total ? <div className="text-xs text-powder">{a.score}/{a.total} câu</div> : null}
        </div>
      </div>

      {(a.skill === "WRITING" || a.skill === "SPEAKING") && (
        <>
          {responses.length > 0 ? sections.map((sec) => {
            const r = responses.find((x) => x.sectionId === sec.id);
            return (
              <div key={sec.id} className="card space-y-3">
                <h2 className="h2">{sec.title || "Đề bài"}</h2>
                {sec.imageUrl && <img src={sec.imageUrl} alt="" className="max-h-80 rounded-lg" />}
                {sec.passage && <details open={!r}><summary className="cursor-pointer text-sm font-semibold text-denim">Xem đề</summary><p className="mt-2 whitespace-pre-line text-sm">{sec.passage}</p></details>}
                {r?.items?.length ? (
                  <ol className="space-y-3">
                    {r.items.map((it, k) => (
                      <li key={k} className="rounded-xl bg-cloud p-3">
                        <p className="mb-1 text-sm font-semibold">{k + 1}. {it.question}</p>
                        {it.audioUrl && <SeekableAudio src={it.audioUrl} />}
                        {it.transcript && <p className="mt-1 text-sm"><b>Transcript:</b> {it.transcript}</p>}
                      </li>
                    ))}
                  </ol>
                ) : null}
                {!r || (!r.essay && !r.audioUrl && !r.items?.length) ? <p className="muted">Không làm trực tiếp phần này.</p> : (
                  <>
                    {r.essay && <div><div className="mb-1 text-sm font-semibold">Bài viết ({r.essay.trim().split(/\s+/).length} từ)</div><p className="whitespace-pre-line rounded-xl bg-cloud p-3 leading-7">{r.essay}</p></div>}
                    {r.audioUrl && <div><div className="mb-1 text-sm font-semibold">Ghi âm</div><SeekableAudio src={r.audioUrl} className="w-full" />{r.transcript && <p className="mt-2 rounded-xl bg-cloud p-3 text-sm"><b>Transcript:</b> {r.transcript}</p>}</div>}
                  </>
                )}
              </div>
            );
          }) : (
            <>
              {a.test?.passage && <div className="card"><h2 className="h2 mb-2">Đề bài</h2>{a.test.imageUrl && <img src={a.test.imageUrl} alt="" className="mb-2 max-h-80 rounded-lg" />}<p className="whitespace-pre-line text-sm">{a.test.passage}</p></div>}
              {a.essay && <div className="card"><h2 className="h2 mb-2">Bài viết ({a.essay.trim().split(/\s+/).length} từ)</h2><p className="whitespace-pre-line leading-7">{a.essay}</p></div>}
              {audio && <div className="card"><h2 className="h2 mb-2">Ghi âm</h2><SeekableAudio src={audio} className="w-full" />{a.transcript && <p className="mt-3 rounded-xl bg-cloud p-3 text-sm"><b>Transcript:</b> {a.transcript}</p>}</div>}
            </>
          )}
          {(attachments.length > 0 || links.length > 0) && (
            <div className="card"><h2 className="h2 mb-2">File và link đã nộp</h2><AttachmentList files={attachments} links={links} /></div>
          )}
          {a.status === "GRADED" && (
            <div className="card">
              <h2 className="h2 mb-3">Chấm điểm của giáo viên {a.gradedBy && <span className="text-sm font-normal text-denim">· {a.gradedBy.name || a.gradedBy.email}</span>}</h2>
              {isIelts && <div className="grid gap-3 sm:grid-cols-4">
                {crit.map((c) => (
                  <div key={c.key} className="rounded-xl bg-cloud p-3 text-center"><div className="text-xs text-denim">{c.label}</div><div className="text-2xl font-bold">{fmtBand(criteria[c.key])}</div></div>
                ))}
              </div>}
              {a.feedback && <div className="mt-4 whitespace-pre-line rounded-xl bg-powder/60 p-4 text-sm leading-7">{a.feedback}</div>}
            </div>
          )}
          {sampleAnswers.length > 0 ? sampleAnswers.map((x) => (
            <details key={x.id} className="card"><summary className="cursor-pointer font-semibold">Xem bài mẫu{sampleAnswers.length > 1 ? ` · ${x.title}` : ""}</summary><p className="mt-3 whitespace-pre-line text-sm leading-7">{x.sampleAnswer}</p></details>
          )) : a.test?.sampleAnswer && <details className="card"><summary className="cursor-pointer font-semibold">Xem bài mẫu</summary><p className="mt-3 whitespace-pre-line text-sm leading-7">{a.test.sampleAnswer}</p></details>}
        </>
      )}

      {qs.length > 0 && a.answers && (
        <div className="card overflow-x-auto">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="h2">Chi tiết câu trả lời</h2>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              {(() => { const sc = qs.filter(isScored); const wrong = sc.filter((q) => !isCorrect(q, answers[q.id])).length; return <><span className="badge bg-ok/15 text-ok">Đúng {sc.length - wrong}</span><span className="badge bg-bad/15 text-bad">Sai {wrong}</span></>; })()}
              {wrongHref && allHref && <a href={onlyWrong ? allHref : wrongHref} className="link">{onlyWrong ? "Xem tất cả câu" : "Chỉ xem câu sai"}</a>}
            </div>
          </div>
          <table className="table">
            <thead><tr><th>#</th><th>Câu hỏi</th><th>{forAdmin ? "Học sinh chọn" : "Bạn chọn"}</th><th>Đáp án</th></tr></thead>
            <tbody>
              {qs.filter(isScored).filter((q) => !onlyWrong || !isCorrect(q, answers[q.id])).map((q) => {
                const ok = isCorrect(q, answers[q.id]);
                const n = no[q.id];
                return (
                  <tr key={q.id} className={ok ? "" : "bg-bad/5"}>
                    <td>{n ? (n.from === n.to ? n.from : `${n.from}–${n.to}`) : ""}</td>
                    <td className="max-w-md">{q.prompt}{q.explanation && <div className="flex gap-1 text-xs text-denim"><Lightbulb size={13} className="shrink-0" />{q.explanation}</div>}</td>
                    <td className={ok ? "text-ok" : "text-bad"}>{answerLabel(q, answers[q.id])}</td>
                    <td>{answerLabel(q, q.answer?.split("/")[0])}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
