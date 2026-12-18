import Link from "next/link";
import { CheckCircle2, Circle, ExternalLink } from "lucide-react";
import { toggleAssignmentDone } from "@/lib/actions/student";
import { fmtDate } from "@/lib/goals";

export type Task = {
  id: string; title: string; note: string | null; kind: string; href: string; manual: boolean; done: boolean;
  startAt: Date | null; dueAt: Date | null; link: string | null;
};

export const KIND_LABEL: Record<string, string> = { TEST: "Bài luyện/đề", SET: "Bộ đề", GRAMMAR: "Ngữ pháp", VOCAB: "Từ vựng", CUSTOM: "Việc khác" };

/** Danh sách task được giao. canToggle: học sinh tự tích xong các task không chấm tự động */
export default function TaskList({ tasks, canToggle = true, empty = "Chưa có task nào." }: { tasks: Task[]; canToggle?: boolean; empty?: string }) {
  if (!tasks.length) return <p className="muted">{empty}</p>;
  const now = new Date();
  return (
    <ul className="divide-y divide-cloud">
      {tasks.map((a) => {
        const late = !a.done && a.dueAt && a.dueAt < now;
        const external = a.href.startsWith("http");
        return (
          <li key={a.id} className="flex items-start gap-3 py-2.5">
            {a.manual && canToggle ? (
              <form action={toggleAssignmentDone.bind(null, a.id)}>
                <button title={a.done ? "Bỏ đánh dấu" : "Đánh dấu đã xong"} className="mt-0.5">
                  {a.done ? <CheckCircle2 size={20} className="text-ok" /> : <Circle size={20} className="text-denim" />}
                </button>
              </form>
            ) : a.done ? <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-ok" /> : <Circle size={20} className="mt-0.5 shrink-0 text-powder" />}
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
