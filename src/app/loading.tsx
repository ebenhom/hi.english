export default function Loading() {
  return (
    <div className="mx-auto max-w-5xl animate-pulse space-y-4 p-6" aria-busy="true" aria-label="Đang tải">
      <div className="h-8 w-1/3 rounded-lg bg-slate-200" />
      <div className="h-4 w-2/3 rounded bg-slate-200" />
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="h-28 rounded-xl bg-slate-200" />
        <div className="h-28 rounded-xl bg-slate-200" />
        <div className="h-28 rounded-xl bg-slate-200" />
      </div>
      <div className="h-48 rounded-xl bg-slate-200" />
    </div>
  );
}
