"use client";
import { Lightbulb, Leaf, Timer } from "lucide-react";
export default function ModePicker({ title, info, tips, timeLimit, onPick, audio = false }: { title: string; info?: string | null; tips?: string | null; timeLimit: number | null; onPick: (m: "practice" | "exam") => void; audio?: boolean }) {
  return (
    <div className="card mx-auto max-w-2xl">
      <h1 className="h1">{title}</h1>
      {info && <p className="mt-2 text-sm text-denim">{info}</p>}
      {tips && <div className="mt-4 rounded-xl bg-cloud p-4 text-sm"><b className="flex items-center gap-1.5"><Lightbulb size={16} />Mẹo làm bài:</b><p className="mt-1 whitespace-pre-line">{tips}</p></div>}
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <button onClick={() => onPick("practice")} className="rounded-xl p-4 text-left ring-1 ring-powder hover:bg-powder">
          <div className="flex items-center gap-2 font-bold"><Leaf size={18} className="text-denim" />Practice</div><div className="text-sm text-denim">Không giới hạn thời gian, làm thoải mái.{audio ? " Tua audio, nghe lại thoải mái." : ""}</div>
        </button>
        <button onClick={() => onPick("exam")} className="rounded-xl bg-midnight p-4 text-left text-white hover:bg-denim">
          <div className="flex items-center gap-2 font-bold"><Timer size={18} />Exam</div><div className="text-sm text-powder">{timeLimit ? `Tính giờ ${timeLimit} phút, hết giờ tự nộp.` : "Làm như thi thật."}{audio ? " Audio chỉ nghe 1 lần, không tua." : ""}</div>
        </button>
      </div>
    </div>
  );
}
