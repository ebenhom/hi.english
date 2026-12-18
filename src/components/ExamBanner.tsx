import Link from "next/link";
import { CalendarClock, AlarmClock } from "lucide-react";
import { ExamInfo, fmtDate, fmtMonth, MISSED_LIMIT } from "@/lib/goals";

/** Hiện ngày thi (đã tính lùi) và đếm ngược 14 ngày trước ngày thi */
export default function ExamBanner({ info, compact }: { info: ExamInfo; compact?: boolean }) {
  if (info.countdown) {
    return (
      <div className="card flex flex-wrap items-center gap-4 bg-midnight text-white ring-midnight">
        <AlarmClock size={36} className="text-ocean" />
        <div className="flex-1">
          <div className="text-sm text-powder">Đếm ngược đến ngày thi · {fmtDate(info.adjusted)}</div>
          <div className="text-3xl font-bold">{info.daysLeft === 0 ? "Hôm nay là ngày thi!" : `Còn ${info.daysLeft} ngày`}</div>
          {info.delayDays > 0 && <div className="mt-1 text-xs text-powder">Đã lùi {info.delayDays} ngày so với ngày thi ban đầu ({fmtDate(info.original)}) vì có tháng bỏ quá {MISSED_LIMIT} task: {info.months.map((m) => `${fmtMonth(m.month)} (${m.missed} task)`).join(", ")}.</div>}
        </div>
        <div className="flex gap-1">
          {Array.from({ length: 15 }, (_, i) => 14 - i).map((d) => (
            <span key={d} title={`${d} ngày`} className={`h-6 w-2 rounded-full ${d >= info.daysLeft ? "bg-ocean" : "bg-white/15"}`} />
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className="card flex flex-wrap items-center gap-3">
      <CalendarClock size={28} className="text-denim" />
      <div className="flex-1 text-sm">
        {info.daysLeft < 0 ? <>Ngày thi dự kiến <b>{fmtDate(info.adjusted)}</b> đã qua. Cập nhật ngày thi mới trong <Link className="link" href="/goals">Mục tiêu</Link>.</> : (
          <>Ngày thi dự kiến <b>{fmtDate(info.adjusted)}</b> · còn <b>{info.daysLeft}</b> ngày</>
        )}
        {info.delayDays > 0 && (
          <div className="mt-1 text-xs text-bad">
            Đã lùi {info.delayDays} ngày vì có tháng bỏ quá {MISSED_LIMIT} task: {info.months.map((m) => `${fmtMonth(m.month)} (${m.missed} task)`).join(", ")}.
          </div>
        )}
      </div>
      {!compact && <Link href="/goals" className="btn-secondary">Sửa mục tiêu</Link>}
    </div>
  );
}
