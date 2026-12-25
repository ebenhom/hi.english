"use client";
import { List, Layers, CircleCheck, Puzzle, Headphones, PenLine, Mic, Volume2, Turtle, Timer, Repeat2, Shuffle, Zap, Brain, Delete } from "lucide-react";
import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { reviewWord, completeVocabMode } from "@/lib/actions/student";
import { requiredModes, canFill, canScramble, PRACTICE_MODES, type PracticeMode, type ModesDone } from "@/lib/vocab-modes";
import { CheckCircle2, Trophy } from "lucide-react";
import SpeakButton, { speak } from "./SpeakButton";
import ResumePrompt from "./ResumePrompt";
import { useProgress, type Saved } from "./useProgress";
import SoundToggle from "./SoundToggle";
import Confetti from "./Confetti";
import { sfx } from "@/lib/sfx";
import { popText } from "./PopLayer";

const CHEERS = ["+1 ⭐", "Đúng rồi! 🎉", "Giỏi quá ✨", "Yay! 💙", "Chuẩn luôn 👍"];

type FlashState = { order: string[]; i: number; ok: number; no: number };
type VProg = { mode: string; flash?: FlashState };

type W = {
  id: string; word: string; ipa: string | null; pos: string | null; meaningVi: string; definition: string | null;
  example: string | null; collocations: string | null; synonyms: string | null; wordFamily: string | null; imageUrl: string | null;
};

const MODES = [
  ["list", "Danh sách", List, "Học"],
  ["flash", "Flashcard", Layers, "Học"],
  ["quiz", "Từ → Nghĩa", CircleCheck, "Luyện"],
  ["reverse", "Nghĩa → Từ", Repeat2, "Luyện"],
  ["listen", "Nghe & gõ", Headphones, "Luyện"],
  ["fill", "Điền vào câu", PenLine, "Luyện"],
  ["speak", "Luyện phát âm", Mic, "Luyện"],
  ["match", "Ghép từ", Puzzle, "Trò chơi"],
  ["scramble", "Xếp chữ", Shuffle, "Trò chơi"],
  ["speed", "Đúng hay sai?", Zap, "Trò chơi"],
  ["memory", "Lật thẻ trí nhớ", Brain, "Trò chơi"],
] as const;
const GROUPS = ["Học", "Luyện", "Trò chơi"] as const;
type Mode = (typeof MODES)[number][0];
type Detail = { mode: string; prompt: string; yourAnswer: string };
type Mark = (id: string, ok: boolean, d?: Detail) => Promise<void>;

function shuffle<T>(a: T[]) { return [...a].sort(() => Math.random() - 0.5); }
const BOX_LABEL = ["Mới", "Đang học", "Đang học", "Đã thuộc", "Đã thuộc", "Thành thạo"];

/** Báo "đã làm xong 1 lượt" của 1 dạng luyện/trò chơi */
const DoneCtx = createContext<(m: PracticeMode) => void>(() => {});

export default function VocabStudy({ words, boxes, setId, loggedIn = false, saved = null, modesDone = {} }: { words: W[]; boxes: Record<string, number>; setId?: string; loggedIn?: boolean; saved?: Saved<VProg>; modesDone?: ModesDone }) {
  const need = useMemo(() => requiredModes(words), [words]);
  const [doneModes, setDoneModes] = useState<ModesDone>(modesDone);
  const [celebrate, setCelebrate] = useState(0);
  useEffect(() => { // khách: lưu trên trình duyệt
    if (!loggedIn && setId) try { setDoneModes(JSON.parse(localStorage.getItem(`hi-vmodes:${setId}`) || "{}")); } catch {}
  }, [loggedIn, setId]);
  async function finishMode(m: PracticeMode) {
    if (!setId || !need.includes(m)) return;
    const wasComplete = need.every((x) => doneModes[x]);
    let next: ModesDone = { ...doneModes, [m]: new Date().toISOString() };
    if (loggedIn) next = (await completeVocabMode(setId, m)).done;
    else localStorage.setItem(`hi-vmodes:${setId}`, JSON.stringify(next));
    setDoneModes(next);
    if (!wasComplete && need.every((x) => next[x])) { setCelebrate((c) => c + 1); popText("Hoàn thành bộ từ! 🏆"); setTimeout(() => sfx("finish"), 400); }
  }
  const nDone = need.filter((m) => doneModes[m]).length;
  const prog = useProgress<VProg>(`vocab:${setId ?? "x"}`, loggedIn, saved);
  const [mode, setModeRaw] = useState<Mode>((saved?.data?.mode as Mode) ?? "flash");
  const [flashInit, setFlashInit] = useState<FlashState | null | undefined>(undefined); // undefined = chưa hỏi
  const savedFlash = prog.saved?.data?.flash;
  const setMode = (m: Mode) => { setModeRaw(m); if (setId) prog.save({ mode: m, flash: prog.saved?.data?.flash }); };
  const [box, setBox] = useState(boxes);
  // các bài tập xáo trộn ngẫu nhiên → chỉ hiển thị sau khi tải xong trên trình duyệt
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const streak = useRef(0);
  async function mark(id: string, ok: boolean, d?: Detail) {
    if (ok) {
      const n = ++streak.current;
      if (n >= 3) { popText(n % 5 === 0 ? `Siêu đỉnh! x${n} 🌟` : `Combo x${n} 🔥`); setTimeout(() => sfx("combo", n), 260); }
      else popText(CHEERS[Math.floor(Math.random() * CHEERS.length)]);
    } else {
      if (streak.current >= 3) popText("Mất combo rồi 🥺");
      streak.current = 0;
    }
    const r = await reviewWord(id, ok, d);
    setBox((b) => ({ ...b, [id]: r.box }));
  }
  if (!words.length) return <p className="muted">Bộ từ chưa có từ nào.</p>;
  if (!mounted || !prog.ready) return <div className="card muted">Đang tải...</div>;
  return (
    <div className="space-y-4">
      {setId && (
        <div className={`rounded-xl p-3 text-sm ring-1 ${nDone === need.length ? "bg-ok/10 ring-ok/40" : "bg-white ring-powder"}`}>
          <Confetti fire={celebrate || false} />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 font-semibold">{nDone === need.length ? <><Trophy size={16} className="text-warn" />Đã hoàn thành bộ từ này!</> : <>Hoàn thành bộ từ: {nDone}/{need.length} dạng Luyện và Trò chơi</>}</span>
            {nDone < need.length && <span className="text-xs text-denim">Còn: {need.filter((m) => !doneModes[m]).map((m) => PRACTICE_MODES[m]).join(", ")}</span>}
          </div>
          <div className="mt-2 h-2 rounded-full bg-cloud"><div className="h-2 rounded-full bg-ok transition-all duration-500" style={{ width: `${need.length ? (nDone / need.length) * 100 : 0}%` }} /></div>
        </div>
      )}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-2">
          {GROUPS.map((g) => (
            <div key={g} className="flex flex-wrap items-center gap-2">
              <span className="w-16 text-xs font-semibold uppercase tracking-wide text-denim">{g}</span>
              {MODES.filter((m) => m[3] === g).map(([k, label, Icon]) => (
                <button key={k} onClick={() => { sfx("click"); setMode(k); }} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition ${mode === k ? "bg-midnight text-white" : "bg-white text-denim ring-1 ring-powder hover:-translate-y-px hover:bg-powder"}`}><Icon size={15} />{label}{setId && doneModes[k as PracticeMode] && need.includes(k as PracticeMode) && <CheckCircle2 size={14} className={mode === k ? "text-ocean" : "text-ok"} />}</button>
              ))}
            </div>
          ))}
        </div>
        <SoundToggle />
      </div>
      <DoneCtx.Provider value={finishMode}>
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
      {mode === "fill" && <Typing words={words.filter(canFill)} mark={mark} kind="fill" />}
      {mode === "speak" && <Pronounce words={words} mark={mark} />}
      {mode === "reverse" && <Reverse words={words} mark={mark} />}
      {mode === "scramble" && <Scramble words={words.filter(canScramble)} mark={mark} />}
      {mode === "speed" && <Speed words={words} mark={mark} />}
      {mode === "memory" && <Memory words={words} />}
      </DoneCtx.Provider>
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

function Flashcards({ words, mark, init, onState }: { words: W[]; mark: Mark; init: FlashState | null; onState: (f: FlashState) => void }) {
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
      <Confetti fire={stats.ok >= Math.ceil(deck.length * 0.7) ? 1 : false} />
      <p className="text-lg font-semibold">Xong lượt! Thuộc {stats.ok} · Chưa thuộc {stats.no}</p>
      <button className="btn mt-4" onClick={() => { setDeck(shuffle(words)); setI(0); setStats({ ok: 0, no: 0 }); }}>Học lại</button>
    </div>
  );
  async function answer(ok: boolean) {
    sfx(ok ? "correct" : "click");
    if (i + 1 >= deck.length) setTimeout(() => sfx("finish"), 200);
    await mark(w.id, ok);
    setStats((s) => ({ ok: s.ok + (ok ? 1 : 0), no: s.no + (ok ? 0 : 1) }));
    setFlipped(false);
    setI(i + 1);
  }
  return (
    <div className="mx-auto max-w-xl">
      <p className="mb-2 text-center text-sm text-denim">{i + 1} / {deck.length} · Bấm vào thẻ để lật</p>
      <div className="flip h-72 cursor-pointer" onClick={() => { sfx("flip"); setFlipped(!flipped); }}>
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

function Quiz({ words, mark }: { words: W[]; mark: Mark }) {
  const [deck] = useState(() => shuffle(words));
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const w = deck[i];
  const options = useMemo(() => w ? shuffle([w, ...shuffle(words.filter((x) => x.id !== w.id)).slice(0, 3)]) : [], [w, words]);
  if (!w) return <Finish score={score} total={deck.length} mode="quiz" />;
  async function pick(o: W) {
    if (picked) return;
    setPicked(o.id);
    const ok = o.id === w.id;
    sfx(ok ? "correct" : "wrong");
    if (ok) setScore(score + 1);
    await mark(w.id, ok, { mode: "Từ → Nghĩa", prompt: `Nghĩa của "${w.word}"`, yourAnswer: o.meaningVi });
  }
  return (
    <div className="card mx-auto max-w-xl">
      <p className="text-sm text-denim">Câu {i + 1}/{deck.length} · Đúng {score}</p>
      <div className="my-4 text-center"><div className="text-3xl font-bold">{w.word}</div><div className="text-denim">{w.ipa} <SpeakButton text={w.word} /></div></div>
      <div className="grid gap-2">
        {options.map((o) => {
          const state = picked ? (o.id === w.id ? "bg-ok/15 ring-ok fx-pop" : o.id === picked ? "bg-bad/15 ring-bad fx-shake" : "") : "hover:bg-powder";
          return <button key={o.id} onClick={() => pick(o)} className={`rounded-lg p-3 text-left ring-1 ring-powder transition ${state}`}>{o.meaningVi}</button>;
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
  const report = useContext(DoneCtx);
  useEffect(() => { if (finished) report("match"); }, [finished]); // eslint-disable-line
  const [finalTime, setFinalTime] = useState(0);
  useEffect(() => { if (finished) setFinalTime((Date.now() - start) / 1000); }, [finished]); // eslint-disable-line
  function pickRight(id: string) {
    if (!sel) return;
    if (sel === id) { const d = [...done, id]; setDone(d); setSel(null); sfx(d.length === pairs.length ? "finish" : "match"); }
    else { sfx("wrong"); setWrong(id); setTimeout(() => setWrong(null), 500); setSel(null); }
  }
  return (
    <div className="card">
      <div className="mb-3 flex justify-between text-sm"><span>Chọn 1 từ bên trái rồi chọn nghĩa đúng bên phải</span><span className="font-semibold"><Timer size={14} className="mr-1 inline" />{finished ? finalTime.toFixed(1) : ((now - start) / 1000).toFixed(1)}s</span></div>
      {finished ? (
        <div className="py-6 text-center"><Confetti fire={round + 1} /><p className="text-lg font-semibold">Hoàn thành trong {finalTime.toFixed(1)} giây!</p><button className="btn mt-3" onClick={() => { setRound(round + 1); setDone([]); setStart(Date.now()); }}>Chơi ván mới</button></div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">{left.map((w) => <button key={w.id} disabled={done.includes(w.id)} onClick={() => { sfx("click"); setSel(w.id); }} className={`w-full rounded-lg p-3 text-left font-semibold ring-1 ring-powder transition ${done.includes(w.id) ? "opacity-30" : sel === w.id ? "bg-midnight text-white" : "hover:bg-powder"}`}>{w.word}</button>)}</div>
          <div className="space-y-2">{right.map((w) => <button key={w.id} disabled={done.includes(w.id)} onClick={() => pickRight(w.id)} className={`w-full rounded-lg p-3 text-left text-sm ring-1 ring-powder ${done.includes(w.id) ? "opacity-30" : wrong === w.id ? "bg-bad/20 fx-shake" : "hover:bg-powder"}`}>{w.meaningVi}</button>)}</div>
        </div>
      )}
    </div>
  );
}

function blank(example: string, word: string) {
  return example.replace(new RegExp(word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"), "_____");
}

function Typing({ words, mark, kind }: { words: W[]; mark: Mark; kind: "listen" | "fill" }) {
  const [deck] = useState(() => shuffle(words));
  const [i, setI] = useState(0);
  const [val, setVal] = useState("");
  const [result, setResult] = useState<null | boolean>(null);
  const [score, setScore] = useState(0);
  const ref = useRef<HTMLInputElement>(null);
  const w = deck[i];
  useEffect(() => { if (w && kind === "listen") setTimeout(() => speak(w.word), 300); ref.current?.focus(); }, [i]); // eslint-disable-line
  if (!deck.length) return <p className="muted">Bộ từ chưa có câu ví dụ chứa từ để luyện điền.</p>;
  if (!w) return <Finish score={score} total={deck.length} mode={kind} />;
  async function check(e: React.FormEvent) {
    e.preventDefault();
    if (result !== null) { setI(i + 1); setVal(""); setResult(null); return; }
    const ok = val.trim().toLowerCase().replace(/\s+/g, " ") === w.word.toLowerCase();
    sfx(ok ? "correct" : "wrong");
    setResult(ok);
    if (ok) setScore(score + 1);
    await mark(w.id, ok, kind === "listen"
      ? { mode: "Nghe & gõ", prompt: "Nghe và gõ lại từ", yourAnswer: val.trim() }
      : { mode: "Điền vào câu", prompt: blank(w.example!, w.word), yourAnswer: val.trim() });
  }
  return (
    <form onSubmit={check} className="card mx-auto max-w-xl space-y-4">
      <p className="text-sm text-denim">Câu {i + 1}/{deck.length} · Đúng {score}</p>
      {kind === "listen" ? (
        <div className="text-center">
          <button type="button" onClick={() => speak(w.word)} className="btn text-lg"><Volume2 size={18} />Nghe lại</button>
          <button type="button" onClick={() => speak(w.word, "en-GB", 0.5)} className="btn-secondary ml-2"><Turtle size={16} />Chậm</button>
          <button type="button" onClick={() => speak(w.word, "en-US")} className="btn-secondary ml-2">US</button>
          {result !== null && <p className="mt-2 text-sm text-denim">Nghĩa: {w.meaningVi}</p>}
        </div>
      ) : (
        <div><p className="text-lg">{blank(w.example!, w.word)}</p><p className="mt-1 text-sm text-denim">Gợi ý: {w.meaningVi} {w.pos && `(${w.pos})`}</p></div>
      )}
      <input ref={ref} value={val} onChange={(e) => setVal(e.target.value)} className={`input text-lg ${result === true ? "fx-pop border-ok" : result === false ? "fx-shake border-bad" : ""}`} placeholder="Gõ từ..." disabled={result !== null} autoComplete="off" autoCapitalize="off" />
      {result !== null && <p className={result ? "font-semibold text-ok" : "font-semibold text-bad"}>{result ? "Chính xác! ✓" : <>Chưa đúng. Đáp án: <b>{w.word}</b> {w.ipa}</>}</p>}
      <button className="btn w-full">{result === null ? "Kiểm tra" : "Tiếp →"}</button>
    </form>
  );
}

function Pronounce({ words, mark }: { words: W[]; mark: Mark }) {
  const report = useContext(DoneCtx);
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
      sfx(good ? "correct" : "wrong");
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
      <p className="mt-3 text-xs text-denim">Từ {(i % words.length) + 1}/{words.length}</p>
      <button onClick={() => { if (i + 1 >= words.length) report("speak"); setI(i + 1); setHeard(""); setOk(null); }} className="btn-secondary mt-2">Từ tiếp theo →</button>
    </div>
  );
}

function Finish({ score, total, mode }: { score: number; total: number; mode: PracticeMode }) {
  const good = total > 0 && score / total >= 0.7;
  const done = useContext(DoneCtx);
  useEffect(() => { sfx(good ? "finish" : "click"); done(mode); }, []); // eslint-disable-line
  return (
    <div className="card fx-pop text-center">
      <Confetti fire={good ? 1 : false} />
      <p className="text-lg font-semibold">Kết quả: {score}/{total} câu đúng</p>
      <p className="mt-1 text-sm text-denim">{good ? "Tuyệt vời! 🎉" : "Từ sai đã được lưu vào Sổ lỗi sai để ôn lại."}</p>
    </div>
  );
}

/** Nghĩa → Từ: hiện nghĩa tiếng Việt, chọn từ tiếng Anh đúng */
function Reverse({ words, mark }: { words: W[]; mark: Mark }) {
  const [deck] = useState(() => shuffle(words));
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const w = deck[i];
  const options = useMemo(() => w ? shuffle([w, ...shuffle(words.filter((x) => x.id !== w.id)).slice(0, 3)]) : [], [w, words]);
  if (!w) return <Finish score={score} total={deck.length} mode="reverse" />;
  async function pick(o: W) {
    if (picked) return;
    setPicked(o.id);
    const ok = o.id === w.id;
    sfx(ok ? "correct" : "wrong");
    if (ok) setScore(score + 1);
    speak(w.word);
    await mark(w.id, ok, { mode: "Nghĩa → Từ", prompt: `Từ nào nghĩa là "${w.meaningVi}"?`, yourAnswer: o.word });
  }
  return (
    <div className="card mx-auto max-w-xl">
      <p className="text-sm text-denim">Câu {i + 1}/{deck.length} · Đúng {score}</p>
      <div className="my-4 text-center"><div className="text-2xl font-bold">{w.meaningVi}</div>{w.pos && <div className="text-sm text-denim">({w.pos})</div>}</div>
      <div className="grid grid-cols-2 gap-2">
        {options.map((o) => {
          const state = picked ? (o.id === w.id ? "bg-ok/15 ring-ok fx-pop" : o.id === picked ? "bg-bad/15 ring-bad fx-shake" : "") : "hover:bg-powder";
          return <button key={o.id} onClick={() => pick(o)} className={`rounded-lg p-3 text-center text-lg font-semibold ring-1 ring-powder transition ${state}`}>{o.word}</button>;
        })}
      </div>
      {picked && <button className="btn mt-4 w-full" onClick={() => { setPicked(null); setI(i + 1); }}>Tiếp →</button>}
    </div>
  );
}

/** Xếp chữ: các chữ cái bị xáo trộn, bấm lần lượt để ghép thành từ đúng */
function Scramble({ words, mark }: { words: W[]; mark: Mark }) {
  const [deck] = useState(() => shuffle(words));
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const [result, setResult] = useState<null | boolean>(null);
  const w = deck[i];
  const letters = useMemo(() => {
    if (!w) return [];
    const ls = w.word.replace(/ /g, "").split("");
    let sh = shuffle(ls);
    for (let k = 0; k < 5 && sh.join("") === ls.join("") && ls.length > 1; k++) sh = shuffle(ls);
    return sh;
  }, [w]);
  if (!deck.length) return <p className="muted">Bộ từ chưa có từ phù hợp để xếp chữ.</p>;
  if (!w) return <Finish score={score} total={deck.length} mode="scramble" />;
  const target = w.word.replace(/ /g, "");
  const built = picked.map((k) => letters[k]).join("");
  async function check(answer: string) {
    const ok = answer.toLowerCase() === target.toLowerCase();
    setResult(ok);
    sfx(ok ? "correct" : "wrong");
    if (ok) setScore((x) => x + 1);
    speak(w.word);
    await mark(w.id, ok, { mode: "Xếp chữ", prompt: `Xếp chữ thành từ nghĩa "${w.meaningVi}"`, yourAnswer: answer });
  }
  function tap(k: number) {
    if (result !== null || picked.includes(k)) return;
    sfx("tick");
    const next = [...picked, k];
    setPicked(next);
    if (next.length === letters.length) check(next.map((x) => letters[x]).join(""));
  }
  return (
    <div className="card mx-auto max-w-xl space-y-4 text-center">
      <p className="text-sm text-denim">Câu {i + 1}/{deck.length} · Đúng {score}</p>
      <div><div className="text-xl font-bold">{w.meaningVi}</div>{w.pos && <div className="text-sm text-denim">({w.pos}) · {target.length} chữ cái</div>}</div>
      <div className={`flex min-h-12 flex-wrap justify-center gap-1.5 rounded-xl bg-cloud p-2 ${result === true ? "fx-pop" : result === false ? "fx-shake" : ""}`}>
        {target.split("").map((_, k) => <span key={k} className={`grid h-10 w-9 place-items-center rounded-lg text-lg font-bold ${built[k] ? (result === false ? "bg-bad/20" : result ? "bg-ok/20" : "bg-white ring-1 ring-ocean") : "bg-white/60"}`}>{built[k] ?? ""}</span>)}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {letters.map((c, k) => <button key={k} disabled={picked.includes(k) || result !== null} onClick={() => tap(k)} className="h-11 w-10 rounded-lg bg-midnight text-lg font-bold text-white shadow transition hover:-translate-y-0.5 disabled:opacity-20">{c}</button>)}
      </div>
      {result === null ? (
        <button type="button" onClick={() => setPicked(picked.slice(0, -1))} disabled={!picked.length} className="btn-secondary"><Delete size={16} />Xoá chữ cuối</button>
      ) : (
        <div className="space-y-2">
          <p className={`font-semibold ${result ? "text-ok" : "text-bad"}`}>{result ? "Chính xác! ✓" : <>Đáp án: <b>{w.word}</b> {w.ipa}</>}</p>
          <button className="btn w-full" onClick={() => { setI(i + 1); setPicked([]); setResult(null); }}>Tiếp →</button>
        </div>
      )}
    </div>
  );
}

/** Đúng hay sai? 60 giây: từ + nghĩa có khớp không, bấm thật nhanh */
function Speed({ words, mark }: { words: W[]; mark: Mark }) {
  const LIMIT = 60;
  const [state, setState] = useState<"ready" | "play" | "end">("ready");
  const [left, setLeft] = useState(LIMIT);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const [flash, setFlash] = useState<"" | "ok" | "no">("");
  const [card, setCard] = useState<{ w: W; meaning: string; truth: boolean } | null>(null);
  const report = useContext(DoneCtx);
  useEffect(() => { if (state === "end") report("speed"); }, [state]); // eslint-disable-line
  const next = () => {
    const w = words[Math.floor(Math.random() * words.length)];
    const truth = words.length < 2 || Math.random() < 0.5;
    const other = shuffle(words.filter((x) => x.id !== w.id))[0];
    setCard({ w, truth, meaning: truth || !other ? w.meaningVi : other.meaningVi });
  };
  useEffect(() => {
    if (state !== "play") return;
    const t = setInterval(() => setLeft((s) => {
      if (s <= 1) { clearInterval(t); setState("end"); sfx("finish"); return 0; }
      if (s <= 6) sfx("tick");
      return s - 1;
    }), 1000);
    return () => clearInterval(t);
  }, [state]);
  async function answer(yes: boolean) {
    if (!card || state !== "play") return;
    const ok = yes === card.truth;
    sfx(ok ? "correct" : "wrong");
    setFlash(ok ? "ok" : "no"); setTimeout(() => setFlash(""), 250);
    if (ok) { setScore((x) => x + 1); setStreak((x) => { setBest((b) => Math.max(b, x + 1)); return x + 1; }); } else setStreak(0);
    const c = card;
    next();
    await mark(c.w.id, ok, { mode: "Đúng hay sai?", prompt: `"${c.w.word}" nghĩa là "${c.meaning}"?`, yourAnswer: yes ? "Đúng" : "Sai" });
  }
  if (words.length < 2) return <p className="muted">Cần ít nhất 2 từ để chơi.</p>;
  if (state === "ready") return (
    <div className="card mx-auto max-w-xl text-center">
      <Zap className="mx-auto text-warn" size={36} />
      <p className="mt-2 text-lg font-semibold">Đúng hay sai? trong {LIMIT} giây</p>
      <p className="text-sm text-denim">Mỗi thẻ có 1 từ và 1 nghĩa. Nghĩa đúng thì bấm Đúng, sai thì bấm Sai. Dùng phím ← (Sai) và → (Đúng) cho nhanh.</p>
      <button className="btn mt-4" onClick={() => { setScore(0); setStreak(0); setBest(0); setLeft(LIMIT); next(); setState("play"); }}>Bắt đầu</button>
    </div>
  );
  if (state === "end") return (
    <div className="card fx-pop mx-auto max-w-xl text-center">
      <Confetti fire={score >= 10 ? score : false} />
      <p className="text-lg font-semibold">Hết giờ! Bạn đúng {score} thẻ</p>
      <p className="text-sm text-denim">Chuỗi đúng dài nhất: {best}</p>
      <button className="btn mt-4" onClick={() => setState("ready")}>Chơi lại</button>
    </div>
  );
  return (
    <div className="card mx-auto max-w-xl text-center" tabIndex={0} onKeyDown={(e) => { if (e.key === "ArrowLeft") answer(false); if (e.key === "ArrowRight") answer(true); }}>
      <div className="flex justify-between text-sm"><span>Điểm: <b>{score}</b>{streak >= 3 && <span className="ml-2 text-warn">🔥 {streak}</span>}</span><span className={left <= 10 ? "font-bold text-bad" : ""}><Timer size={14} className="mr-1 inline" />{left}s</span></div>
      <div className="mt-1 h-1.5 rounded-full bg-cloud"><div className="h-1.5 rounded-full bg-ocean transition-all duration-1000 ease-linear" style={{ width: `${(left / LIMIT) * 100}%` }} /></div>
      {card && (
        <div key={card.w.id + card.meaning} className={`fx-pop my-6 rounded-2xl p-6 transition ${flash === "ok" ? "bg-ok/15" : flash === "no" ? "bg-bad/15" : "bg-powder/60"}`}>
          <div className="text-3xl font-bold">{card.w.word}</div>
          <div className="mt-2 text-lg">= {card.meaning}</div>
        </div>
      )}
      <div className="grid grid-cols-2 gap-3">
        <button className="btn-secondary border-bad py-3 text-bad" onClick={() => answer(false)}>✗ Sai</button>
        <button className="btn bg-ok py-3 hover:bg-ok/90" onClick={() => answer(true)}>✓ Đúng</button>
      </div>
    </div>
  );
}

/** Lật thẻ trí nhớ: tìm cặp từ – nghĩa trong các thẻ úp */
function Memory({ words }: { words: W[] }) {
  const [round, setRound] = useState(0);
  const cards = useMemo(() => shuffle(shuffle(words).slice(0, 6).flatMap((w) => [{ key: w.id + "w", id: w.id, text: w.word, en: true }, { key: w.id + "m", id: w.id, text: w.meaningVi, en: false }])), [words, round]); // eslint-disable-line
  const [open, setOpen] = useState<string[]>([]);
  const [done, setDone] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [lock, setLock] = useState(false);
  const finished = cards.length > 0 && done.length * 2 === cards.length;
  const report = useContext(DoneCtx);
  useEffect(() => { if (finished) report("memory"); }, [finished]); // eslint-disable-line
  function flip(c: (typeof cards)[number]) {
    if (lock || open.includes(c.key) || done.includes(c.id)) return;
    sfx("flip");
    if (c.en) speak(c.text);
    const o = [...open, c.key];
    setOpen(o);
    if (o.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = o.map((k) => cards.find((x) => x.key === k)!);
      if (a.id === b.id) {
        const d = [...done, a.id];
        setTimeout(() => { setDone(d); setOpen([]); sfx(d.length * 2 === cards.length ? "finish" : "match"); }, 350);
      } else {
        setLock(true);
        setTimeout(() => { sfx("wrong"); setOpen([]); setLock(false); }, 900);
      }
    }
  }
  if (words.length < 2) return <p className="muted">Cần ít nhất 2 từ để chơi.</p>;
  return (
    <div className="card">
      <div className="mb-3 flex justify-between text-sm"><span>Lật 2 thẻ: tìm từ và nghĩa của nó</span><span className="font-semibold">Số lượt: {moves}</span></div>
      {finished ? (
        <div className="py-6 text-center"><Confetti fire={round + 1} /><p className="text-lg font-semibold">Tìm hết {cards.length / 2} cặp trong {moves} lượt!</p><button className="btn mt-3" onClick={() => { setRound(round + 1); setDone([]); setOpen([]); setMoves(0); }}>Chơi ván mới</button></div>
      ) : (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {cards.map((c) => {
            const shown = open.includes(c.key) || done.includes(c.id);
            return (
              <button key={c.key} onClick={() => flip(c)} className={`flip h-24 ${done.includes(c.id) ? "opacity-40" : ""}`}>
                <div className={`flip-inner h-full ${shown ? "flipped" : ""}`}>
                  <div className="flip-face grid place-items-center rounded-xl bg-midnight text-2xl font-bold text-white shadow">?</div>
                  <div className={`flip-face flip-back grid place-items-center rounded-xl p-2 text-center text-sm shadow ring-1 ${c.en ? "bg-white font-bold ring-ocean" : "bg-powder ring-powder"}`}>{c.text}</div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
