"use client";
import { List, Layers, CircleCheck, Puzzle, Headphones, PenLine, Mic, Volume2, Turtle, Timer } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { reviewWord } from "@/lib/actions/student";
import SpeakButton, { speak } from "./SpeakButton";
import ResumePrompt from "./ResumePrompt";
import { useProgress, type Saved } from "./useProgress";

type FlashState = { order: string[]; i: number; ok: number; no: number };
type VProg = { mode: string; flash?: FlashState };

type W = {
  id: string; word: string; ipa: string | null; pos: string | null; meaningVi: string; definition: string | null;
  example: string | null; collocations: string | null; synonyms: string | null; wordFamily: string | null; imageUrl: string | null;
};

const MODES = [
  ["list", "Danh sách", List],
  ["flash", "Flashcard", Layers],
  ["quiz", "Trắc nghiệm nghĩa", CircleCheck],
  ["match", "Ghép từ", Puzzle],
  ["listen", "Nghe & gõ", Headphones],
  ["fill", "Điền vào câu", PenLine],
  ["speak", "Luyện phát âm", Mic],
] as const;
type Mode = (typeof MODES)[number][0];

function shuffle<T>(a: T[]) { return [...a].sort(() => Math.random() - 0.5); }
const BOX_LABEL = ["Mới", "Đang học", "Đang học", "Đã thuộc", "Đã thuộc", "Thành thạo"];

export default function VocabStudy({ words, boxes, setId, loggedIn = false, saved = null }: { words: W[]; boxes: Record<string, number>; setId?: string; loggedIn?: boolean; saved?: Saved<VProg> }) {
  const prog = useProgress<VProg>(`vocab:${setId ?? "x"}`, loggedIn, saved);
  const [mode, setModeRaw] = useState<Mode>((saved?.data?.mode as Mode) ?? "flash");
  const [flashInit, setFlashInit] = useState<FlashState | null | undefined>(undefined); // undefined = chưa hỏi
  const savedFlash = prog.saved?.data?.flash;
  const setMode = (m: Mode) => { setModeRaw(m); if (setId) prog.save({ mode: m, flash: prog.saved?.data?.flash }); };
  const [box, setBox] = useState(boxes);
  // các bài tập xáo trộn ngẫu nhiên → chỉ hiển thị sau khi tải xong trên trình duyệt
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  async function mark(id: string, ok: boolean) {
    const r = await reviewWord(id, ok);
    setBox((b) => ({ ...b, [id]: r.box }));
  }
  if (!words.length) return <p className="muted">Bộ từ chưa có từ nào.</p>;
  if (!mounted || !prog.ready) return <div className="card muted">Đang tải...</div>;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {MODES.map(([k, label, Icon]) => (
          <button key={k} onClick={() => setMode(k)} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm ${mode === k ? "bg-midnight text-white" : "bg-white text-denim ring-1 ring-powder hover:bg-powder"}`}><Icon size={15} />{label}</button>
        ))}
      </div>
      {mode === "list" && <ListMode words={words} box={box} />}
      {mode === "flash" && (
        savedFlash && savedFlash.i > 0 && savedFlash.i < savedFlash.order.length && flashInit === undefined && prog.saved
          ? <ResumePrompt summary={`Đang học dở thẻ ${savedFlash.i + 1}/${savedFlash.order.length}`} updatedAt={prog.saved.updatedAt}
              onResume={() => setFlashInit(savedFlash)} onRestart={() => setFlashInit(null)} />
          : <Flashcards words={words} mark={mark} init={flashInit ?? null} onState={(f) => { if (setId) prog.save({ mode: "flash", flash: f }); }} />
      )}
      {mode === "quiz" && <Quiz words={words} mark={mark} />}
      {mode === "match" && <Match words={words} />}
      {mode === "listen" && <Typing words={words} mark={mark} kind="listen" />}
      {mode === "fill" && <Typing words={words.filter((w) => w.example && w.example.toLowerCase().includes(w.word.toLowerCase()))} mark={mark} kind="fill" />}
      {mode === "speak" && <Pronounce words={words} mark={mark} />}
    </div>
  );
}

function WordDetail({ w }: { w: W }) {
  return (
    <div className="space-y-1.5 text-sm">
      {w.definition && <p><b>Định nghĩa:</b> {w.definition}</p>}
      {w.example && <p><b>Ví dụ:</b> <i>{w.example}</i> <SpeakButton text={w.example} /></p>}
      {w.collocations && <p><b>Collocation:</b> {w.collocations}</p>}
      {w.wordFamily && <p><b>Word family:</b> {w.wordFamily}</p>}
      {w.synonyms && <p><b>Đồng/trái nghĩa:</b> {w.synonyms}</p>}
    </div>
  );
}

function ListMode({ words, box }: { words: W[]; box: Record<string, number> }) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {words.map((w) => (
        <div key={w.id} className="card">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-lg font-bold">{w.word}</span> {w.pos && <span className="text-xs text-denim">({w.pos})</span>}
              <div className="text-sm text-denim">{w.ipa} <SpeakButton text={w.word} label="UK" /> <SpeakButton text={w.word} accent="en-US" label="US" /></div>
            </div>
            <span className={`badge ${box[w.id] >= 3 ? "bg-ok/15 text-ok" : ""}`}>{BOX_LABEL[box[w.id] ?? 0]}</span>
          </div>
          <p className="mt-1 font-semibold">{w.meaningVi}</p>
          <div className="mt-2"><WordDetail w={w} /></div>
          {w.imageUrl && <img src={w.imageUrl} alt={w.word} className="mt-2 h-28 rounded-lg object-cover" />}
        </div>
      ))}
    </div>
  );
}

function Flashcards({ words, mark, init, onState }: { words: W[]; mark: (id: string, ok: boolean) => Promise<void>; init: FlashState | null; onState: (f: FlashState) => void }) {
  const [deck, setDeck] = useState(() => {
    if (init) { const byId = Object.fromEntries(words.map((w) => [w.id, w])); const d = init.order.map((id) => byId[id]).filter(Boolean); if (d.length) return d; }
    return shuffle(words);
  });
  const [i, setI] = useState(init?.i ?? 0);
  const [flipped, setFlipped] = useState(false);
  const [stats, setStats] = useState({ ok: init?.ok ?? 0, no: init?.no ?? 0 });
  useEffect(() => { onState({ order: deck.map((x) => x.id), i, ok: stats.ok, no: stats.no }); }, [i, deck]); // eslint-disable-line
  const w = deck[i];
  useEffect(() => { if (w && !flipped) speak(w.word); }, [i]); // eslint-disable-line
  if (!w) return (
    <div className="card text-center">
      <p className="text-lg font-semibold">Xong lượt! Thuộc {stats.ok} · Chưa thuộc {stats.no}</p>
      <button className="btn mt-4" onClick={() => { setDeck(shuffle(words)); setI(0); setStats({ ok: 0, no: 0 }); }}>Học lại</button>
    </div>
  );
  async function answer(ok: boolean) {
    await mark(w.id, ok);
    setStats((s) => ({ ok: s.ok + (ok ? 1 : 0), no: s.no + (ok ? 0 : 1) }));
    setFlipped(false);
    setI(i + 1);
  }
  return (
    <div className="mx-auto max-w-xl">
      <p className="mb-2 text-center text-sm text-denim">{i + 1} / {deck.length} · Bấm vào thẻ để lật</p>
      <div className="flip h-72 cursor-pointer" onClick={() => setFlipped(!flipped)}>
        <div className={`flip-inner h-full ${flipped ? "flipped" : ""}`}>
          <div className="flip-face grid place-items-center rounded-2xl bg-powder p-6 text-center shadow">
            <div>
              <div className="text-4xl font-bold">{w.word}</div>
              <div className="mt-2 text-denim">{w.ipa} {w.pos && `· ${w.pos}`}</div>
              <div className="mt-3"><SpeakButton text={w.word} label="UK" /> <SpeakButton text={w.word} accent="en-US" label="US" /></div>
            </div>
          </div>
          <div className="flip-face flip-back overflow-auto rounded-2xl bg-white p-6 shadow ring-1 ring-powder">
            <div className="text-2xl font-bold">{w.meaningVi}</div>
            <div className="mt-3"><WordDetail w={w} /></div>
          </div>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button className="btn-secondary border-bad text-bad" onClick={() => answer(false)}>✗ Chưa thuộc</button>
        <button className="btn bg-ok hover:bg-ok/90" onClick={() => answer(true)}>✓ Đã thuộc</button>
      </div>
    </div>
  );
}

function Quiz({ words, mark }: { words: W[]; mark: (id: string, ok: boolean) => Promise<void> }) {
  const [deck] = useState(() => shuffle(words));
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const w = deck[i];
  const options = useMemo(() => w ? shuffle([w, ...shuffle(words.filter((x) => x.id !== w.id)).slice(0, 3)]) : [], [w, words]);
  if (!w) return <div className="card text-center text-lg font-semibold">Kết quả: {score}/{deck.length} câu đúng</div>;
  async function pick(o: W) {
    if (picked) return;
    setPicked(o.id);
    const ok = o.id === w.id;
    if (ok) setScore(score + 1);
    await mark(w.id, ok);
  }
  return (
    <div className="card mx-auto max-w-xl">
      <p className="text-sm text-denim">Câu {i + 1}/{deck.length} · Đúng {score}</p>
      <div className="my-4 text-center"><div className="text-3xl font-bold">{w.word}</div><div className="text-denim">{w.ipa} <SpeakButton text={w.word} /></div></div>
      <div className="grid gap-2">
        {options.map((o) => {
          const state = picked ? (o.id === w.id ? "bg-ok/15 ring-ok" : o.id === picked ? "bg-bad/15 ring-bad" : "") : "hover:bg-powder";
          return <button key={o.id} onClick={() => pick(o)} className={`rounded-lg p-3 text-left ring-1 ring-powder ${state}`}>{o.meaningVi}</button>;
        })}
      </div>
      {picked && <button className="btn mt-4 w-full" onClick={() => { setPicked(null); setI(i + 1); }}>Tiếp →</button>}
    </div>
  );
}

function Match({ words }: { words: W[] }) {
  const [round, setRound] = useState(0);
  const pairs = useMemo(() => shuffle(words).slice(0, 6), [words, round]); // eslint-disable-line
  const left = useMemo(() => shuffle(pairs), [pairs]);
  const right = useMemo(() => shuffle(pairs), [pairs]);
  const [sel, setSel] = useState<string | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const [wrong, setWrong] = useState<string | null>(null);
  const [start, setStart] = useState(Date.now());
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(t); }, []);
  const finished = done.length === pairs.length;
  const [finalTime, setFinalTime] = useState(0);
  useEffect(() => { if (finished) setFinalTime((Date.now() - start) / 1000); }, [finished]); // eslint-disable-line
  function pickRight(id: string) {
    if (!sel) return;
    if (sel === id) { setDone([...done, id]); setSel(null); }
    else { setWrong(id); setTimeout(() => setWrong(null), 500); setSel(null); }
  }
  return (
    <div className="card">
      <div className="mb-3 flex justify-between text-sm"><span>Chọn 1 từ bên trái rồi chọn nghĩa đúng bên phải</span><span className="font-semibold"><Timer size={14} className="mr-1 inline" />{finished ? finalTime.toFixed(1) : ((now - start) / 1000).toFixed(1)}s</span></div>
      {finished ? (
        <div className="py-6 text-center"><p className="text-lg font-semibold">Hoàn thành trong {finalTime.toFixed(1)} giây!</p><button className="btn mt-3" onClick={() => { setRound(round + 1); setDone([]); setStart(Date.now()); }}>Chơi ván mới</button></div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">{left.map((w) => <button key={w.id} disabled={done.includes(w.id)} onClick={() => setSel(w.id)} className={`w-full rounded-lg p-3 text-left font-semibold ring-1 ring-powder ${done.includes(w.id) ? "opacity-30" : sel === w.id ? "bg-midnight text-white" : "hover:bg-powder"}`}>{w.word}</button>)}</div>
          <div className="space-y-2">{right.map((w) => <button key={w.id} disabled={done.includes(w.id)} onClick={() => pickRight(w.id)} className={`w-full rounded-lg p-3 text-left text-sm ring-1 ring-powder ${done.includes(w.id) ? "opacity-30" : wrong === w.id ? "bg-bad/20" : "hover:bg-powder"}`}>{w.meaningVi}</button>)}</div>
        </div>
      )}
    </div>
  );
}

function blank(example: string, word: string) {
  return example.replace(new RegExp(word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"), "_____");
}

function Typing({ words, mark, kind }: { words: W[]; mark: (id: string, ok: boolean) => Promise<void>; kind: "listen" | "fill" }) {
  const [deck] = useState(() => shuffle(words));
  const [i, setI] = useState(0);
  const [val, setVal] = useState("");
  const [result, setResult] = useState<null | boolean>(null);
  const [score, setScore] = useState(0);
  const ref = useRef<HTMLInputElement>(null);
  const w = deck[i];
  useEffect(() => { if (w && kind === "listen") setTimeout(() => speak(w.word), 300); ref.current?.focus(); }, [i]); // eslint-disable-line
  if (!deck.length) return <p className="muted">Bộ từ chưa có câu ví dụ chứa từ để luyện điền.</p>;
  if (!w) return <div className="card text-center text-lg font-semibold">Kết quả: {score}/{deck.length}</div>;
  async function check(e: React.FormEvent) {
    e.preventDefault();
    if (result !== null) { setI(i + 1); setVal(""); setResult(null); return; }
    const ok = val.trim().toLowerCase() === w.word.toLowerCase();
    setResult(ok);
    if (ok) setScore(score + 1);
    await mark(w.id, ok);
  }
  return (
    <form onSubmit={check} className="card mx-auto max-w-xl space-y-4">
      <p className="text-sm text-denim">Câu {i + 1}/{deck.length} · Đúng {score}</p>
      {kind === "listen" ? (
        <div className="text-center">
          <button type="button" onClick={() => speak(w.word)} className="btn text-lg"><Volume2 size={18} />Nghe lại</button>
          <button type="button" onClick={() => speak(w.word, "en-GB", 0.5)} className="btn-secondary ml-2"><Turtle size={16} />Chậm</button>
          <p className="mt-2 text-sm text-denim">Gợi ý: {w.meaningVi}</p>
        </div>
      ) : (
        <div><p className="text-lg">{blank(w.example!, w.word)}</p><p className="mt-1 text-sm text-denim">Gợi ý: {w.meaningVi} {w.pos && `(${w.pos})`}</p></div>
      )}
      <input ref={ref} value={val} onChange={(e) => setVal(e.target.value)} className="input text-lg" placeholder="Gõ từ..." disabled={result !== null} autoComplete="off" autoCapitalize="off" />
      {result !== null && <p className={result ? "font-semibold text-ok" : "font-semibold text-bad"}>{result ? "Chính xác! ✓" : <>Chưa đúng. Đáp án: <b>{w.word}</b> {w.ipa}</>}</p>}
      <button className="btn w-full">{result === null ? "Kiểm tra" : "Tiếp →"}</button>
    </form>
  );
}

function Pronounce({ words, mark }: { words: W[]; mark: (id: string, ok: boolean) => Promise<void> }) {
  const [i, setI] = useState(0);
  const [heard, setHeard] = useState("");
  const [listening, setListening] = useState(false);
  const [ok, setOk] = useState<null | boolean>(null);
  const w = words[i % words.length];
  const SR = typeof window !== "undefined" ? ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition) : null;
  function start() {
    if (!SR) return;
    const rec = new SR();
    rec.lang = "en-GB";
    rec.maxAlternatives = 5;
    rec.onresult = async (e: any) => {
      const alts: string[] = Array.from(e.results[0]).map((a: any) => String(a.transcript).toLowerCase().trim());
      setHeard(alts[0]);
      const good = alts.some((a) => a.replace(/[.!?]/g, "") === w.word.toLowerCase());
      setOk(good);
      await mark(w.id, good);
    };
    rec.onend = () => setListening(false);
    setListening(true); setHeard(""); setOk(null);
    rec.start();
  }
  return (
    <div className="card mx-auto max-w-xl text-center">
      {!SR && <p className="mb-3 rounded-lg bg-warn/15 p-2 text-sm">Trình duyệt này chưa hỗ trợ nhận dạng giọng nói. Hãy dùng Chrome hoặc Edge.</p>}
      <div className="text-4xl font-bold">{w.word}</div>
      <div className="mt-1 text-denim">{w.ipa}</div>
      <div className="mt-3"><SpeakButton text={w.word} label="Nghe mẫu UK" /> <SpeakButton text={w.word} accent="en-US" label="US" /></div>
      <button onClick={start} disabled={!SR || listening} className="btn mt-5"><Mic size={16} />{listening ? "Đang nghe..." : "Bấm và đọc to"}</button>
      {heard && <p className="mt-4">Máy nghe được: <b>{heard}</b></p>}
      {ok !== null && <p className={`mt-1 font-semibold ${ok ? "text-ok" : "text-bad"}`}>{ok ? "Phát âm tốt! ✓" : "Chưa khớp, nghe mẫu và thử lại nhé."}</p>}
      <button onClick={() => { setI(i + 1); setHeard(""); setOk(null); }} className="btn-secondary mt-4">Từ tiếp theo →</button>
    </div>
  );
}
