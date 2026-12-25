import { Lightbulb, BookOpen, PenLine, ClipboardList, RotateCcw, ChevronLeft } from "lucide-react";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { toggleMistake, deleteMistake, resolveMistakesOf } from "@/lib/actions/student";
import Chip from "@/components/Chip";

export const dynamic = "force-dynamic";

const KINDS = { VOCAB: ["Từ vựng", BookOpen], GRAMMAR: ["Ngữ pháp", PenLine], TEST: ["Luyện tập", ClipboardList] } as const;
type Kind = keyof typeof KINDS;
const kindOf = (m: { kind: string | null; source: string }): Kind =>
  (m.kind as Kind) in KINDS ? (m.kind as Kind) : m.source.startsWith("Từ vựng:") ? "VOCAB" : m.source.startsWith("Ngữ pháp:") ? "GRAMMAR" : "TEST";
const lessonName = (src: string) => src.replace(/^(Từ vựng|Ngữ pháp):\s*/, "");
const fmt = (d: Date) => d.toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", day: "numeric", month: "numeric" });

export default async function Mistakes({ searchParams }: { searchParams: Promise<{ all?: string; kind?: string; src?: string }> }) {
  const u = await requireUser();
  const sp = await searchParams;
  const list = await prisma.mistake.findMany({ where: { userId: u.id, ...(sp.all ? {} : { resolved: false }) }, orderBy: { createdAt: "desc" }, take: 1000 });
  const href = (p: Record<string, string | undefined>) => {
    const q = new URLSearchParams(Object.entries({ all: sp.all, kind: sp.kind, src: sp.src, ...p }).filter(([, v]) => v) as [string, string][]);
    return `/mistakes${q.size ? `?${q}` : ""}`;
  };
  const byKind = sp.kind ? list.filter((m) => kindOf(m) === sp.kind) : list;
  // gom theo bài đã luyện
  const lessons = new Map<string, { source: string; url: string | null; kind: Kind; open: number; total: number; last: Date }>();
  for (const m of byKind) {
    const l = lessons.get(m.source) ?? { source: m.source, url: m.sourceUrl, kind: kindOf(m), open: 0, total: 0, last: m.createdAt };
    l.total++; if (!m.resolved) l.open++;
    if (m.createdAt > l.last) l.last = m.createdAt;
    lessons.set(m.source, l);
  }
  const current = sp.src ? lessons.get(sp.src) ?? null : null;
  const items = current ? byKind.filter((m) => m.source === current.source) : [];
  const count = (k?: Kind) => list.filter((m) => !m.resolved && (!k || kindOf(m) === k)).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="h1">Sổ lỗi sai</h1><p className="muted">Câu làm sai ở từ vựng, ngữ pháp và bài luyện được tự lưu, chia theo từng bài. Hiểu rồi thì bấm &quot;Đã hiểu&quot;.</p></div>
        <Link href={href({ all: sp.all ? undefined : "1" })} className="btn-secondary">{sp.all ? "Chỉ hiện lỗi chưa xử lý" : "Hiện cả lỗi đã hiểu"}</Link>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Chip href={href({ kind: undefined, src: undefined })} active={!sp.kind}>Tất cả ({count()})</Chip>
        {(Object.keys(KINDS) as Kind[]).map((k) => <Chip key={k} href={href({ kind: k, src: undefined })} active={sp.kind === k}>{KINDS[k][0]} ({count(k)})</Chip>)}
      </div>

      {current ? (
        <div className="card space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <Link href={href({ src: undefined })} className="link inline-flex items-center text-sm"><ChevronLeft size={16} />Tất cả bài</Link>
              <h2 className="h2 mt-1">{lessonName(current.source)}</h2>
              <p className="text-xs text-denim">{KINDS[current.kind][0]} · {current.open} lỗi chưa xử lý</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {current.url && <Link href={current.url} className="btn btn-sm"><RotateCcw size={14} />Làm lại bài</Link>}
              {current.open > 0 && <form action={resolveMistakesOf.bind(null, current.source)}><button className="btn-secondary btn-sm">✓ Đã hiểu tất cả</button></form>}
            </div>
          </div>
          <ul className="fx-rise space-y-3">
            {items.map((m) => (
              <li key={m.id} className={`rounded-xl p-3 ring-1 ring-powder ${m.resolved ? "opacity-50" : ""}`}>
                <p className="text-sm font-semibold">{m.question}</p>
                <p className="mt-1 text-sm"><span className="text-bad">Bạn: {m.yourAnswer}</span> · <span className="text-ok">Đúng: {m.correctAnswer}</span></p>
                {m.explanation && <p className="mt-1 flex gap-1.5 text-sm text-denim"><Lightbulb size={16} className="mt-0.5 shrink-0" />{m.explanation}</p>}
                <div className="mt-2 flex gap-3 text-xs">
                  <span className="text-denim">{fmt(m.createdAt)}</span>
                  <form action={toggleMistake.bind(null, m.id, !m.resolved)}><button className="link">{m.resolved ? "Đánh dấu chưa hiểu" : "✓ Đã hiểu"}</button></form>
                  <form action={deleteMistake.bind(null, m.id)}><button className="text-bad hover:underline">Xóa</button></form>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="fx-rise grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[...lessons.values()].sort((a, b) => b.last.getTime() - a.last.getTime()).map((l) => {
            const Icon = KINDS[l.kind][1];
            return (
              <Link key={l.source} href={href({ src: l.source })} className="card card-hover">
                <div className="flex items-center justify-between gap-2">
                  <span className="badge inline-flex items-center gap-1"><Icon size={12} />{KINDS[l.kind][0]}</span>
                  <span className="text-xs text-denim">gần nhất {fmt(l.last)}</span>
                </div>
                <h3 className="mt-2 font-bold">{lessonName(l.source)}</h3>
                <p className="mt-1 text-sm"><b className={l.open ? "text-bad" : "text-ok"}>{l.open}</b> lỗi chưa xử lý{sp.all && l.total !== l.open ? ` / ${l.total}` : ""}</p>
              </Link>
            );
          })}
        </div>
      )}
      {lessons.size === 0 && <div className="card text-center muted">Không có lỗi sai nào cần xem lại. Giỏi lắm!</div>}
    </div>
  );
}
