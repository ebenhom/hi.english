"use client";
import { useState } from "react";
import { Upload, Link2, X, FileText } from "lucide-react";
import { uploadFile } from "@/lib/upload-client";
import type { Attachment } from "@/lib/sections";
import SeekableAudio from "./SeekableAudio";

/** Ô 1 link (audio/ảnh): dán link hoặc tải file lên */
export function UrlOrUpload({ label, value, onChange, accept }: { label: string; value: string; onChange: (v: string) => void; accept: string }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function up(f: File) {
    setBusy(true); setErr("");
    try { onChange((await uploadFile(f)).url); } catch (e: any) { setErr(e.message); }
    setBusy(false);
  }
  return (
    <div>
      <label className="label">{label}</label>
      <div className="flex gap-2">
        <input value={value} onChange={(e) => onChange(e.target.value)} className="input" placeholder="Dán link, hoặc tải file lên →" />
        <label className="btn-secondary btn-sm shrink-0 cursor-pointer"><Upload size={14} />{busy ? "Đang tải..." : "Tải lên"}
          <input type="file" accept={accept} className="hidden" onChange={(e) => e.target.files?.[0] && up(e.target.files[0])} />
        </label>
      </div>
      {err && <p className="mt-1 text-xs text-bad">{err}</p>}
      {value && accept.startsWith("audio") && <SeekableAudio src={value} className="mt-2 w-full" />}
      {value && accept.startsWith("image") && <img src={value} alt="" className="mt-2 max-h-40 rounded" />}
    </div>
  );
}

/** Danh sách nhiều file + nhiều link */
export function FilesAndLinks({ files, links, onFiles, onLinks, accept = "*/*", hint }: {
  files: Attachment[]; links: string[]; onFiles: (f: Attachment[]) => void; onLinks: (l: string[]) => void; accept?: string; hint?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [link, setLink] = useState("");
  async function up(list: FileList) {
    setBusy(true); setErr("");
    const out = [...files];
    for (const f of Array.from(list)) {
      try { out.push(await uploadFile(f)); } catch (e: any) { setErr(e.message); }
    }
    onFiles(out);
    setBusy(false);
  }
  function addLink() {
    const l = link.trim();
    if (!l) return;
    onLinks([...links, /^https?:\/\//.test(l) ? l : `https://${l}`]);
    setLink("");
  }
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <label className="btn-secondary btn-sm cursor-pointer"><Upload size={14} />{busy ? "Đang tải lên..." : "Tải file lên"}
          <input type="file" multiple accept={accept} className="hidden" onChange={(e) => e.target.files?.length && up(e.target.files)} />
        </label>
        <div className="flex min-w-[260px] flex-1 gap-2">
          <input value={link} onChange={(e) => setLink(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addLink(); } }} className="input py-1.5" placeholder="Dán link Google Drive, Docs, YouTube..." />
          <button type="button" onClick={addLink} className="btn-secondary btn-sm shrink-0"><Link2 size={14} />Gắn link</button>
        </div>
      </div>
      {hint && <p className="text-xs text-denim">{hint}</p>}
      {err && <p className="text-xs text-bad">{err}</p>}
      {(files.length > 0 || links.length > 0) && (
        <ul className="space-y-1 text-sm">
          {files.map((f, i) => (
            <li key={"f" + i} className="flex items-center gap-2 rounded-lg bg-cloud px-2 py-1">
              <FileText size={14} className="text-denim" /><a href={f.url} target="_blank" className="link flex-1 truncate">{f.name}</a>
              <button type="button" onClick={() => onFiles(files.filter((_, j) => j !== i))} className="text-bad"><X size={14} /></button>
            </li>
          ))}
          {links.map((l, i) => (
            <li key={"l" + i} className="flex items-center gap-2 rounded-lg bg-cloud px-2 py-1">
              <Link2 size={14} className="text-denim" /><a href={l} target="_blank" className="link flex-1 truncate">{l}</a>
              <button type="button" onClick={() => onLinks(links.filter((_, j) => j !== i))} className="text-bad"><X size={14} /></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Hiển thị file + link đính kèm (cho học sinh xem) */
export function AttachmentList({ files, links }: { files?: Attachment[] | null; links?: string[] | null }) {
  if (!files?.length && !links?.length) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {files?.map((f, i) => {
        const isAudio = /audio|\.mp3|\.m4a|\.wav|\.webm/i.test((f.mime || "") + f.url);
        const isImg = /image|\.png|\.jpe?g|\.gif|\.webp/i.test((f.mime || "") + f.url);
        if (isAudio) return <div key={i} className="w-full"><p className="text-xs text-denim">{f.name}</p><SeekableAudio src={f.url} className="w-full" /></div>;
        if (isImg) return <a key={i} href={f.url} target="_blank"><img src={f.url} alt={f.name} className="max-h-60 rounded-lg ring-1 ring-powder" /></a>;
        return <a key={i} href={f.url} target="_blank" className="btn-secondary btn-sm"><FileText size={14} />{f.name}</a>;
      })}
      {links?.map((l, i) => <a key={"l" + i} href={l} target="_blank" className="btn-secondary btn-sm"><Link2 size={14} />{l.replace(/^https?:\/\//, "").slice(0, 40)}</a>)}
    </div>
  );
}
