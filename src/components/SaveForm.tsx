"use client";
import { useActionState, startTransition } from "react";
import type { SaveState } from "@/lib/actions/admin";

export default function SaveForm({ action, children }: { action: (s: SaveState, fd: FormData) => Promise<SaveState>; children: React.ReactNode }) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        // tự gọi action để form không bị xóa trắng khi có lỗi
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => formAction(fd));
      }}
    >
      {children}
      {state?.error && <pre className="whitespace-pre-wrap rounded-lg bg-bad/10 p-3 text-sm text-bad">{state.error}</pre>}
      {state?.ok && <p className="rounded-lg bg-ok/10 p-3 text-sm text-ok">✓ {state.ok}</p>}
      <button disabled={pending} className="btn">{pending ? "Đang lưu..." : "Lưu"}</button>
    </form>
  );
}
