import Link from "next/link";
import { CheckCircle2, Circle, ExternalLink } from "lucide-react";
import { fmtDate } from "@/lib/goals";
import { adminSetTaskDone } from "@/lib/actions/admin";
import TaskSubmit from "./TaskSubmit";
import { AttachmentList } from "./FilePicker";
import type { Attachment } from "@/lib/sections";

export type Task = {
  id: string; title: string; note: string | null; kind: string; href: string; manual: boolean; done: boolean;
  startAt: Date | null; dueAt: Date | null; link: string | null;
  submission?: { doneAt: Date; note: string | null; files: unknown; links: unknown; byAdmin: boolean } | null;
};

export const KIND_LABEL: Record<string, string> = { TEST: "Bài luyện/đề", SET: "Bộ đề", GRAMMAR: "Ngữ pháp", VOCAB: "Từ vựng", CUSTOM: "Việc khác" };

/**
 * Danh sách task được giao. Task tự hoàn thành khi học sinh làm xong bài trên web;
 * task "việc khác" hoàn thành khi học sinh nộp bài/minh chứng.
 * adminFor: id học sinh (trang quản trị) → giáo viên xem bài nộp và đánh dấu xong giúp.
 */
export default function TaskList({ tasks, adminFor, empty = "Chưa có task nào." }: { tasks: Task[]; adminFor?: string; empty?: string }) {
  if (!tasks.length) return <p className="muted">{empty}</p>;
  const now = new Date();
  return (
    <ul className="divide-y divide-cloud">
      {tasks.map((a) => {
        const late = !a.done && a.dueAt && a.dueAt < now;
        const external = a.href.startsWith("http");
        const sub = a.submission;
        return (
          <li key={a.id} className="flex items-start gap-3 py-2.5">
            {a.done ? <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-ok" /> : <Circle size={20} className="mt-0.5 shrink-0 text-powder" />}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="badge">{KIND_LABEL[a.kind] ?? a.kind}</span>
                {a.href ? (
                  external ? <a href={a.href} target="_blank" rel="noreferrer" className={`inline-flex items-center gap-1 font-semibold hover:underline ${a.done ? "text-denim line-through" : ""}`}>{a.title}<ExternalLink size={13} /></a>
                    : <Link href={a.href} className={`font-semibold hover:underline ${a.done ? "text-denim line-through" : ""}`}>{a.title}</Link>
                ) : <span className={`font-semibold ${a.done ? "text-denim line-through" : ""}`}>{a.title}</span>}
              </div>
              {a.note && <p className="mt-0.5 whitespace-pre-line text-xs text-denim">{a.note}</p>}
              {a.link && a.href !== a.link && <a href={a.link} target="_blank" rel="noreferrer" className="link text-xs">Tài liệu kèm theo</a>}
              {a.kind === "VOCAB" && !a.done && <p className="text-xs text-denim">Tự hoàn thành khi bạn ôn hết các từ trong bộ (flashcard, trắc nghiệm...).</p>}
              {sub && (sub.note || (sub.files as Attachment[] | null)?.length || (sub.links as string[] | null)?.length) ? (
                <div className="mt-1 rounded-lg bg-cloud p-2 text-xs">
                  <b>Bài đã nộp {fmtDate(sub.doneAt)}:</b> {sub.note && <span className="whitespace-pre-line">{sub.note}</span>}
                  <AttachmentList files={sub.files as Attachment[]} links={sub.links as string[]} />
                </div>
              ) : sub?.byAdmin ? <p className="text-xs text-denim">Giáo viên đã đánh dấu hoàn thành.</p> : null}
              {!adminFor && a.manual && !a.done && <TaskSubmit assignmentId={a.id} />}
              {!adminFor && a.manual && a.done && !sub?.byAdmin && <TaskSubmit assignmentId={a.id} again />}
              {adminFor && (
                <form action={adminSetTaskDone.bind(null, a.id, adminFor, !a.done)}>
                  <button className="link text-xs">{a.done ? (sub ? "Bỏ hoàn thành" : "") : "Đánh dấu xong giúp học sinh"}</button>
                </form>
              )}
            </div>
            <div className="shrink-0 text-right text-xs">
              {a.done ? <span className="badge bg-ok/15 text-ok">Đã xong</span> : late ? <span className="badge bg-bad/15 text-bad">Quá hạn</span> : <span className="badge bg-warn/20">Chưa làm</span>}
              {a.dueAt && <div className="mt-1 text-denim">Hạn {fmtDate(a.dueAt)}</div>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
