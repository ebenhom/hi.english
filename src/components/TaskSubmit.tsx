"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Send } from "lucide-react";
import { submitTaskWork } from "@/lib/actions/student";
import type { Attachment } from "@/lib/sections";
import { FilesAndLinks } from "./FilePicker";

/** Nộp bài cho task "việc khác": vài dòng ghi chú, file (ghi âm, ảnh, Word...) hoặc link */
export default function TaskSubmit({ assignmentId, again }: { assignmentId: string; again?: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [files, setFiles] = useState<Attachment[]>([]);
  const [links, setLinks] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  if (!open) return <button onClick={() => setOpen(true)} className={again ? "link text-xs" : "btn btn-sm mt-1"}>{again ? "Nộp lại" : <><Send size={13} />Nộp bài</>}</button>;
  return (
    <div className="mt-2 space-y-2 rounded-xl bg-cloud p-3">
      <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} className="input text-sm" placeholder="Viết bài làm hoặc ghi chú (vd: đã nghe podcast, tóm tắt 3 ý chính...)" />
      <FilesAndLinks files={files} links={links} onFiles={setFiles} onLinks={setLinks} accept="audio/*,video/*,image/*,.pdf,.doc,.docx,.txt" />
      {err && <p className="text-xs text-bad">{err}</p>}
      <div className="flex gap-2">
        <button disabled={busy} className="btn btn-sm" onClick={async () => {
          setBusy(true); setErr("");
          const r = await submitTaskWork(assignmentId, { note, files, links });
          setBusy(false);
          if (r.error) setErr(r.error); else { setOpen(false); router.refresh(); }
        }}>{busy ? "Đang nộp..." : "Nộp"}</button>
        <button className="btn-secondary btn-sm" onClick={() => setOpen(false)}>Huỷ</button>
      </div>
    </div>
  );
}
