"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { saveProgress, clearProgress } from "@/lib/actions/progress";

export type Saved<T> = { data: T; updatedAt: string } | null;

/**
 * Lưu tiến trình làm bài: tài khoản đăng nhập lưu trên máy chủ (mở máy khác vẫn làm tiếp được),
 * khách thì lưu trong trình duyệt.
 */
export function useProgress<T>(key: string, loggedIn: boolean, initial: Saved<T>) {
  const [saved, setSaved] = useState<Saved<T>>(initial);
  const [ready, setReady] = useState(loggedIn);
  const timer = useRef<any>(null);
  const last = useRef<string>("");
  const lsKey = `hi-progress:${key}`;

  useEffect(() => {
    if (loggedIn) return;
    try { const raw = localStorage.getItem(lsKey); if (raw) setSaved(JSON.parse(raw)); } catch {}
    setReady(true);
  }, [loggedIn, lsKey]);

  const flush = useCallback((data: T) => {
    const json = JSON.stringify(data);
    if (json === last.current) return;
    last.current = json;
    if (loggedIn) saveProgress(key, data).catch(() => {});
    else try { localStorage.setItem(lsKey, JSON.stringify({ data, updatedAt: new Date().toISOString() })); } catch {}
  }, [key, loggedIn, lsKey]);

  /** Gọi mỗi khi trạng thái thay đổi: tự lưu sau 1,5 giây */
  const save = useCallback((data: T) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => flush(data), 1500);
  }, [flush]);

  const clear = useCallback(() => {
    clearTimeout(timer.current);
    last.current = "";
    setSaved(null);
    if (loggedIn) clearProgress(key).catch(() => {});
    else try { localStorage.removeItem(lsKey); } catch {}
  }, [key, loggedIn, lsKey]);

  useEffect(() => () => clearTimeout(timer.current), []);
  return { saved, ready, save, clear, flush };
}

export function fmtSavedAt(iso: string) {
  return new Date(iso).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" });
}
