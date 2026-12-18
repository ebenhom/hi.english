"use client";
import { Timer, Hourglass, Mic, Circle, Square, Paperclip } from "lucide-react";
import { useRef, useState } from "react";
import Link from "next/link";
import { submitProductive } from "@/lib/actions/student";
import { uploadFile } from "@/lib/upload-client";
import type { Section, Attachment } from "@/lib/sections";
import ModePicker from "./ModePicker";
import { AttachmentList, FilesAndLinks } from "./FilePicker";
import { useTimer, fmtTime } from "./Timer";

type T = { id: string; title: string; exam: string; skill: string; instructions: string | null; timeLimit: number | null; tips: string | null; sampleAnswer: string | null; questionType: string | null; sections: Section[] };
type Resp = { essay: string; blob?: Blob; transcript: string; seconds: number };

export default function ProductiveRunner({ test, loggedIn }: { test: T; loggedIn: boolean }) {
  const [mode, setMode] = useState<"practice" | "exam" | null>(null);
  if (!mode) return <ModePicker title={test.title} info={test.instructions} tips={test.tips} timeLimit={test.timeLimit} onPick={setMode} />;
  return <Runner test={test} mode={mode} loggedIn={loggedIn} />;
}

function Done({ attemptId, test }: { attemptId: string; test: T }) {
  const samples = test.sections.filter((s) => s.sampleAnswer);
  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-midnight p-6 text-center text-white">
        <div className="text-2xl font-bold">Đã nộp bài!</div>
        <p className="mt-1 text-powder">Bài đang chờ giáo viên chấm và nhận xét. Bạn sẽ thấy kết quả ở mục Kết quả.</p>
        <Link href={`/results/${attemptId}`} className="mt-3 inline-block rounded-lg bg-white px-4 py-2 font-semibold text-midnight">Xem bài đã nộp</Link>
      </div>
      {(samples.length > 0 || test.sampleAnswer) && (
        <div className="card space-y-4">
          <h2 className="h2">Bài mẫu tham khảo</h2>
          {test.sampleAnswer && <p className="whitespace-pre-line text-sm leading-7">{test.sampleAnswer}</p>}
          {samples.map((s) => <div key={s.id}><h3 className="font-bold">{s.title}</h3><p className="whitespace-pre-line text-sm leading-7">{s.sampleAnswer}</p></div>)}
        </div>
      )}
    </div>
  );
}

function Runner({ test, mode, loggedIn }: { test: T; mode: "practice" | "exam"; loggedIn: boolean }) {
  const writing = test.skill === "WRITING";
  const [part, setPart] = useState(0);
  const [resp, setResp] = useState<Record<string, Resp>>({});
  const [files, setFiles] = useState<Attachment[]>([]);
  const [links, setLinks] = useState<string[]>([]);
  const [done, setDone] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const limit = mode === "exam" && test.timeLimit ? test.timeLimit * 60 : null;
  const { elapsed, remaining } = useTimer(limit, () => submit(true), !done);
  const sec = test.sections[part];
  const r = resp[sec.id] ?? { essay: "", transcript: "", seconds: 0 };
  const setR = (patch: Partial<Resp>) => setResp((x) => ({ ...x, [sec.id]: { ...(x[sec.id] ?? { essay: "", transcript: "", seconds: 0 }), ...patch } }));
  const words = r.essay.trim() ? r.essay.trim().split(/\s+/).length : 0;
  const minWords = test.exam !== "IELTS" || !writing ? 0 : /task\s*1/i.test(`${sec.title} ${test.questionType} ${test.title}`) ? 150 : 250;
  const isCueCard = /part\s*2|cue/i.test(`${sec.title} ${test.questionType} ${test.title}`);

  async function submit(auto = false) {
    if (busy || done) return;
    if (!loggedIn) { setErr("Hãy đăng nhập để nộp bài cho giáo viên chấm."); return; }
    setBusy(true); setErr("");
    try {
      const responses = [];
      for (const [i, s] of test.sections.entries()) {
        const x = resp[s.id];
        if (!x) continue;
        let audioUrl: string | undefined;
        if (x.blob) audioUrl = (await uploadFile(x.blob, `speaking-${i + 1}.webm`)).url;
        responses.push({ sectionId: s.id, essay: x.essay || undefined, audioUrl, transcript: x.transcript || undefined });
      }
      const res = await submitProductive({ testId: test.id, responses, attachments: files, links, durationSec: elapsed, mode });
      if ("error" in res && res.error) { if (!auto) setErr(res.error); }
      else if ("attemptId" in res) setDone(res.attemptId!);
    } catch (e: any) { setErr(e.message || "Có lỗi khi nộp bài"); }
    setBusy(false);
  }
  if (done) return <Done attemptId={done} test={test} />;

  return (
    <div className="space-y-4">
      <div className="sticky top-14 z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white/95 p-3 shadow ring-1 ring-powder backdrop-blur">
        <div className="font-semibold">{test.title} <span className="badge ml-1">{mode === "exam" ? "Exam" : "Practice"}</span></div>
        <div className="flex items-center gap-3">
          <span className={`font-mono text-lg font-bold ${remaining != null && remaining < 300 ? "text-bad" : ""}`}><Timer size={18} className="mr-1 inline" />{fmtTime(remaining ?? elapsed)}</span>
          <button onClick={() => submit()} disabled={busy} className="btn">{busy ? "Đang nộp..." : "Nộp bài"}</button>
        </div>
      </div>
      {test.sections.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {test.sections.map((s, i) => {
            const x = resp[s.id];
            const has = x && (x.essay.trim() || x.blob);
            return <button key={s.id} onClick={() => setPart(i)} className={`rounded-lg px-3 py-1.5 text-sm ${i === part ? "bg-midnight text-white" : "bg-white ring-1 ring-powder hover:bg-powder"}`}>{s.title || `Part ${i + 1}`}{has ? " ✓" : ""}</button>;
          })}
        </div>
      )}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card space-y-3">
          <h2 className="h2">{sec.title || test.title}</h2>
          {sec.instructions && <p className="text-sm text-denim">{sec.instructions}</p>}
          {sec.imageUrl && <img src={sec.imageUrl} alt="" className="rounded-lg" />}
          {sec.audioUrl && <audio controls src={sec.audioUrl} className="w-full" />}
          <div className={`whitespace-pre-line text-[15px] leading-7 ${!writing && isCueCard ? "rounded-xl bg-powder p-4" : ""}`}>{sec.passage}</div>
          <AttachmentList files={sec.files} links={sec.links} />
        </div>
        {writing ? (
          <div className="card flex flex-col">
            <div className="mb-2 text-sm"><span className={minWords && words >= minWords ? "font-semibold text-ok" : "text-denim"}>{words} từ{minWords ? ` (tối thiểu ${minWords})` : ""}</span></div>
            <textarea value={r.essay} onChange={(e) => setR({ essay: e.target.value })} spellCheck={false} className="input min-h-[380px] flex-1 font-[inherit] leading-7" placeholder="Viết bài ngay tại đây, hoặc tải file / gắn link ở bên dưới..." />
          </div>
        ) : (
          <Recorder key={sec.id} cue={isCueCard} value={r} onChange={setR} />
        )}
      </div>

      <div className="card space-y-2">
        <h3 className="flex items-center gap-2 font-bold"><Paperclip size={16} />Nộp thêm bằng file hoặc link (không bắt buộc)</h3>
        <p className="text-xs text-denim">Ví dụ: ảnh chụp bài viết tay, file Word/PDF, file ghi âm, video, hoặc link Google Drive/Docs. File trên 4MB (như video) nên gắn link Drive.</p>
        {loggedIn ? <FilesAndLinks files={files} links={links} onFiles={setFiles} onLinks={setLinks} accept="audio/*,video/*,image/*,.pdf,.doc,.docx,.txt" /> : <p className="text-sm text-denim"><Link href="/login" className="link">Đăng nhập</Link> để tải file và nộp bài.</p>}
      </div>
      {err && <p className="rounded-lg bg-bad/10 p-3 text-sm text-bad">{err}</p>}
      <div className="flex justify-end"><button onClick={() => submit()} disabled={busy} className="btn">{busy ? "Đang nộp..." : "Nộp bài cho giáo viên"}</button></div>
    </div>
  );
}

function Recorder({ cue, value, onChange }: { cue: boolean; value: Resp; onChange: (p: Partial<Resp>) => void }) {
  const [rec, setRec] = useState<"idle" | "prep" | "rec">("idle");
  const [err, setErr] = useState("");
  const [prepLeft, setPrepLeft] = useState(60);
  const [recSec, setRecSec] = useState(0);
  const mr = useRef<MediaRecorder | null>(null);
  const sr = useRef<any>(null);
  const timer = useRef<any>(null);

  function startPrep() {
    setRec("prep"); setPrepLeft(60);
    timer.current = setInterval(() => setPrepLeft((p) => { if (p <= 1) { clearInterval(timer.current); startRec(); return 0; } return p - 1; }), 1000);
  }
  async function startRec() {
    setErr("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks: Blob[] = [];
      const m = new MediaRecorder(stream, { audioBitsPerSecond: 32000 });
      m.ondataavailable = (e) => chunks.push(e.data);
      m.onstop = () => { onChange({ blob: new Blob(chunks, { type: m.mimeType }) }); stream.getTracks().forEach((t) => t.stop()); };
      m.start(); mr.current = m;
      setRec("rec"); setRecSec(0);
      clearInterval(timer.current);
      timer.current = setInterval(() => setRecSec((s) => s + 1), 1000);
      const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SR) {
        const r = new SR(); r.lang = "en-GB"; r.continuous = true; r.interimResults = false;
        r.onresult = (e: any) => { let t = ""; for (const res of e.results) t += res[0].transcript + " "; onChange({ transcript: t.trim() }); };
        r.onend = () => { if (mr.current?.state === "recording") try { r.start(); } catch {} };
        r.start(); sr.current = r;
      }
    } catch { setErr("Không truy cập được micro. Hãy cho phép quyền micro, hoặc tải file ghi âm lên ở bên dưới."); setRec("idle"); }
  }
  function stopRec() {
    clearInterval(timer.current);
    mr.current?.stop(); sr.current?.stop();
    onChange({ seconds: recSec });
    setRec("idle");
  }
  return (
    <div className="card space-y-4 text-center">
      {rec === "idle" && !value.blob && (
        <div className="space-y-2">
          {cue && <button onClick={startPrep} className="btn w-full"><Hourglass size={16} />Chuẩn bị 1 phút rồi tự ghi âm</button>}
          <button onClick={startRec} className={cue ? "btn-secondary w-full" : "btn w-full"}><Mic size={16} />Bắt đầu ghi âm ngay</button>
          <p className="text-xs text-denim">Ghi âm hoạt động tốt nhất trên Chrome/Edge. Hoặc tải file ghi âm/video lên ở mục bên dưới.</p>
        </div>
      )}
      {rec === "prep" && <div><div className="text-5xl font-bold">{prepLeft}s</div><p className="text-denim">Ghi chú ý chính ra giấy. Hết giờ sẽ tự ghi âm.</p><button onClick={() => { clearInterval(timer.current); startRec(); }} className="btn-secondary mt-3">Bắt đầu nói luôn</button></div>}
      {rec === "rec" && <div><div className="text-5xl font-bold text-bad"><Circle size={22} fill="currentColor" className="mr-2 inline animate-pulse" />{fmtTime(recSec)}</div><button onClick={stopRec} className="btn mt-3"><Square size={14} />Dừng ghi âm</button></div>}
      {rec === "idle" && value.blob && (
        <div className="space-y-3">
          <audio controls src={URL.createObjectURL(value.blob)} className="w-full" />
          <button onClick={() => onChange({ blob: undefined, transcript: "" })} className="btn-secondary">Ghi lại</button>
        </div>
      )}
      {value.transcript && <div className="rounded-xl bg-cloud p-3 text-left text-sm"><b>Transcript tự động:</b> {value.transcript}</div>}
      {err && <p className="text-sm text-bad">{err}</p>}
    </div>
  );
}
