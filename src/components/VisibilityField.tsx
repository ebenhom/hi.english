"use client";
import { useState } from "react";
import { VISIBILITY } from "@/lib/access";

type Student = { id: string; name: string };

/**
 * Chọn "Ai được dùng": Công khai / Chỉ học sinh / Chỉ học sinh được chỉ định (+ danh sách học sinh).
 * Dùng trong form thường (tự sinh input name="visibility", "allowedUserIds")
 * hoặc điều khiển bằng onChange (trình tạo đề).
 */
export default function VisibilityField({ students, visibility, allowed, onChange, className = "" }: {
  students: Student[];
  visibility?: string; allowed?: string[];
  onChange?: (visibility: string, allowed: string[]) => void;
  className?: string;
}) {
  const [vis, setVis] = useState(visibility || "PUBLIC");
  const [ids, setIds] = useState<string[]>(allowed ?? []);
  const update = (v: string, a: string[]) => { setVis(v); setIds(a); onChange?.(v, a); };
  return (
    <div className={className}>
      <label className="label">Ai được dùng</label>
      <select name={onChange ? undefined : "visibility"} value={vis} onChange={(e) => update(e.target.value, ids)} className="input">
        {VISIBILITY.map((v) => <option key={v.key} value={v.key}>{v.label}</option>)}
      </select>
      {vis === "SELECTED" && (
        <div className="mt-2 rounded-xl bg-cloud p-3">
          <div className="mb-1 flex items-center justify-between text-xs text-denim">
            <span>Chọn học sinh được dùng ({ids.length})</span>
            <button type="button" className="link" onClick={() => update(vis, ids.length === students.length ? [] : students.map((s) => s.id))}>{ids.length === students.length ? "Bỏ chọn hết" : "Chọn hết"}</button>
          </div>
          <div className="grid max-h-44 gap-1 overflow-y-auto sm:grid-cols-2">
            {students.map((s) => (
              <label key={s.id} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name={onChange ? undefined : "allowedUserIds"} value={s.id} checked={ids.includes(s.id)}
                  onChange={(e) => update(vis, e.target.checked ? [...ids, s.id] : ids.filter((x) => x !== s.id))} />
                {s.name}
              </label>
            ))}
            {students.length === 0 && <p className="text-sm text-denim">Chưa có học sinh nào.</p>}
          </div>
        </div>
      )}
    </div>
  );
}
