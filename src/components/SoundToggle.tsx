"use client";
import { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { isMuted, setMuted, sfx } from "@/lib/sfx";

/** Bật/tắt âm thanh hiệu ứng (lưu trên trình duyệt) */
export default function SoundToggle() {
  const [muted, setM] = useState(false);
  useEffect(() => setM(isMuted()), []);
  return (
    <button type="button" onClick={() => { setMuted(!muted); setM(!muted); if (muted) setTimeout(() => sfx("click"), 0); }}
      className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-sm text-denim ring-1 ring-powder hover:bg-powder" title="Âm thanh hiệu ứng">
      {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}{muted ? "Âm thanh: tắt" : "Âm thanh: bật"}
    </button>
  );
}
