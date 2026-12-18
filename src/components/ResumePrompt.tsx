"use client";
import { History, RotateCcw, Play } from "lucide-react";
import { fmtSavedAt } from "./useProgress";

/** Hỏi học sinh: làm tiếp bài đang dở hay làm lại từ đầu */
export default function ResumePrompt({ summary, updatedAt, onResume, onRestart }: { summary: string; updatedAt: string; onResume: () => void; onRestart: () => void }) {
  return (
    <div className="card mx-auto max-w-lg space-y-3 text-center">
      <History className="mx-auto text-denim" size={30} />
      <h2 className="h2">Bạn đang làm dở bài này</h2>
      <p className="text-sm text-denim">{summary} · lưu lúc {fmtSavedAt(updatedAt)}</p>
      <div className="flex flex-wrap justify-center gap-2">
        <button onClick={onResume} className="btn"><Play size={16} />Làm tiếp</button>
        <button onClick={onRestart} className="btn-secondary"><RotateCcw size={16} />Làm lại từ đầu</button>
      </div>
    </div>
  );
}
