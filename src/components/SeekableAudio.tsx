"use client";
import { useEffect, useRef } from "react";

/**
 * Trình phát audio tua được. File ghi âm từ trình duyệt (webm) thường không ghi độ dài,
 * khiến thanh tua không kéo được: ở đây tự dò độ dài rồi trả về đầu bài.
 */
export default function SeekableAudio({ src, className = "w-full", noDownload }: { src: string; className?: string; noDownload?: boolean }) {
  const ref = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    const a = ref.current;
    if (!a) return;
    let fixing = false;
    const onMeta = () => {
      if (a.duration === Infinity || isNaN(a.duration)) {
        fixing = true;
        a.currentTime = 1e101;
      }
    };
    const onUpdate = () => {
      if (fixing) { fixing = false; a.currentTime = 0; }
    };
    a.addEventListener("loadedmetadata", onMeta);
    a.addEventListener("timeupdate", onUpdate);
    return () => { a.removeEventListener("loadedmetadata", onMeta); a.removeEventListener("timeupdate", onUpdate); };
  }, [src]);
  return <audio ref={ref} key={src} controls preload="metadata" src={src} className={className} controlsList={noDownload ? "nodownload" : undefined} />;
}
