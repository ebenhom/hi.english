"use client";
import { useEffect, useState } from "react";

export function useTimer(limitSec: number | null, onEnd?: () => void, running = true, initialElapsed = 0) {
  const [elapsed, setElapsed] = useState(initialElapsed);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, [running]);
  useEffect(() => {
    if (running && limitSec && elapsed >= limitSec) onEnd?.();
  }, [elapsed]); // eslint-disable-line
  const remaining = limitSec ? Math.max(0, limitSec - elapsed) : null;
  return { elapsed, remaining };
}

export function fmtTime(s: number) {
  const m = Math.floor(s / 60), r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}
