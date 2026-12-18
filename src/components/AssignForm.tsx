"use client";
import { useState } from "react";

type Opt = { id: string; title: string; extra?: string };

/** Form giao task: chọn loại (bài luyện/đề, ngữ pháp, bộ từ, việc khác), học sinh, ngày bắt đầu và hạn */
export default function AssignForm({ action, tests, testSets = [], lessons, sets, students, fixedStudent }: {
  action: (fd: FormData) => void | Promise<void>;
  tests: Opt[]; testSets?: Opt[]; lessons: Opt[]; sets: Opt[];
  students: { id: string; name: string }[];
  fixedStudent?: string; // giao cho 1 học sinh cố định (trang chi tiết học sinh)
}) {
  const [kind, setKind] = useState("TEST");
  const [all, setAll] = useState(false);
  const KINDS = [["TEST", "Bài luyện / đề"], ["SET", "Bộ đề nhiều kỹ năng"], ["GRAMMAR", "Bài ngữ pháp"], ["VOCAB", "Bộ từ vựng"], ["CUSTOM", "Việc khác (tự mô tả)"]];
  const sel = (name: string, opts: Opt[]) => (
    <select name={name} className="input" required={kind !== "CUSTOM"}>
      {opts.map((o) => <option key={o.id} value={o.id}>{o.extra ? `[${o.extra}] ` : ""}{o.title}</option>)}
    </select>
  );
  return (
    <form action={action} className="card grid gap-3 md:grid-cols-2" onSubmit={(e) => {
      if (!fixedStudent && !all && !new FormData(e.currentTarget).getAll("students").length) { e.preventDefault(); alert("Chọn ít nhất 1 học sinh hoặc tích “Tất cả học sinh”."); }
    }}>
      <input type="hidden" name="kind" value={kind} />
      {fixedStudent && <input type="hidden" name="students" value={fixedStudent} />}
      <div className="md:col-span-2 flex flex-wrap gap-2">
        {KINDS.map(([k, l]) => (
          <button type="button" key={k} onClick={() => setKind(k)} className={`rounded-full px-3 py-1 text-sm ${kind === k ? "bg-midnight text-white" : "bg-white text-denim ring-1 ring-powder hover:bg-powder"}`}>{l}</button>
        ))}
      </div>
      {kind === "TEST" && <div className="md:col-span-2"><label className="label">Chọn bài luyện / đề</label>{sel("target_TEST", tests)}</div>}
      {kind === "SET" && <div className="md:col-span-2"><label className="label">Chọn bộ đề</label>{sel("target_SET", testSets)}</div>}
      {kind === "GRAMMAR" && <div className="md:col-span-2"><label className="label">Chọn bài ngữ pháp</label>{sel("target_GRAMMAR", lessons)}</div>}
      {kind === "VOCAB" && <div className="md:col-span-2"><label className="label">Chọn bộ từ</label>{sel("target_VOCAB", sets)}</div>}
      <div><label className="label">Tiêu đề task {kind !== "CUSTOM" && <span className="font-normal text-denim">(để trống = tên bài)</span>}</label><input name="title" className="input" required={kind === "CUSTOM"} placeholder={kind === "CUSTOM" ? "Ví dụ: Nghe podcast 15 phút và ghi chú" : ""} /></div>
      <div><label className="label">Link kèm theo (Drive, Docs, YouTube...)</label><input name="link" type="url" className="input" placeholder="https://" /></div>
      <div className="md:col-span-2"><label className="label">Ghi chú / hướng dẫn</label><textarea name="note" rows={2} className="input" placeholder="Làm ở chế độ thi, viết lại Task 2 theo nhận xét..." /></div>
      <div><label className="label">Ngày bắt đầu</label><input name="startAt" type="date" className="input" /></div>
      <div><label className="label">Hạn hoàn thành</label><input name="dueAt" type="date" className="input" /></div>
      {!fixedStudent && (
        <div className="md:col-span-2">
          <label className="label">Giao cho</label>
          <label className="mb-2 flex items-center gap-2 text-sm"><input type="checkbox" name="allStudents" checked={all} onChange={(e) => setAll(e.target.checked)} /> Tất cả học sinh (kể cả học sinh thêm sau)</label>
          {!all && (
            <div className="grid max-h-48 gap-1 overflow-y-auto rounded-xl bg-cloud p-3 sm:grid-cols-2 lg:grid-cols-3">
              {students.map((s) => <label key={s.id} className="flex items-center gap-2 text-sm"><input type="checkbox" name="students" value={s.id} />{s.name}</label>)}
              {students.length === 0 && <p className="text-sm text-denim">Chưa có học sinh. Đổi vai trò người dùng thành Học sinh ở mục Người dùng.</p>}
            </div>
          )}
        </div>
      )}
      <label className="flex items-center gap-2 text-sm md:col-span-2"><input type="checkbox" name="notify" defaultChecked /> Gửi email báo task mới</label>
      <button className="btn md:col-span-2">Giao task</button>
    </form>
  );
}
