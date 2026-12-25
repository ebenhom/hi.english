"use client";
import { Volume2 } from "lucide-react";
import { pickVoice } from "@/lib/tts";
// Đọc từ bằng giọng đọc có sẵn của trình duyệt (miễn phí, không cần API)
export function speak(text: string, accent: "en-GB" | "en-US" = "en-GB", rate = 0.9) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = accent;
  u.rate = rate;
  const voice = pickVoice(window.speechSynthesis.getVoices(), accent);
  if (voice) u.voice = voice;
  window.speechSynthesis.speak(u);
}

export default function SpeakButton({ text, accent = "en-GB", label }: { text: string; accent?: "en-GB" | "en-US"; label?: string }) {
  return (
    <button type="button" onClick={(e) => { e.stopPropagation(); speak(text, accent); }} className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs text-denim hover:bg-powder" title={`Nghe (${accent === "en-GB" ? "UK" : "US"})`}>
      <Volume2 size={14} />{label ? <span>{label}</span> : null}
    </button>
  );
}
