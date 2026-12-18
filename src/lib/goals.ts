// Mục tiêu, ngày thi và quy tắc lùi ngày thi
import { getAssignmentsFor } from "./stats";

const DAY = 86400000;
const vnMonth = (d: Date) => new Date(d.getTime() + 7 * 3600 * 1000).toISOString().slice(0, 7); // "2027-01"
const vnMidnight = (d: Date) => { const x = new Date(d.getTime() + 7 * 3600 * 1000); return Date.UTC(x.getUTCFullYear(), x.getUTCMonth(), x.getUTCDate()); };

export const MISSED_LIMIT = 3; // quá 3 task/tháng chưa làm thì lùi 1 ngày thi
export const COUNTDOWN_DAYS = 14;

export type ExamInfo = {
  original: Date;
  adjusted: Date;
  delayDays: number;
  months: { month: string; missed: number }[]; // các tháng bị lùi
  daysLeft: number;
  countdown: boolean;
};

/**
 * Quy tắc: trong mỗi tháng (tính theo hạn nộp), nếu số task được giao đã quá hạn mà chưa hoàn thành
 * nhiều hơn 3 thì ngày thi dự kiến lùi 1 ngày. Mỗi tháng như vậy lùi thêm 1 ngày.
 */
export async function getExamInfo(user: { id: string; examDate: Date | null; roadmapStart: Date | null }): Promise<ExamInfo | null> {
  if (!user.examDate) return null;
  const now = new Date();
  const tasks = await getAssignmentsFor(user.id);
  const missedByMonth: Record<string, number> = {};
  for (const t of tasks) {
    if (t.done || !t.dueAt || t.dueAt >= now) continue;
    if (user.roadmapStart && t.dueAt < user.roadmapStart) continue;
    const m = vnMonth(t.dueAt);
    missedByMonth[m] = (missedByMonth[m] ?? 0) + 1;
  }
  const months = Object.entries(missedByMonth).filter(([, n]) => n > MISSED_LIMIT).map(([month, missed]) => ({ month, missed })).sort((a, b) => a.month.localeCompare(b.month));
  const adjusted = new Date(user.examDate.getTime() + months.length * DAY);
  const daysLeft = Math.round((vnMidnight(adjusted) - vnMidnight(now)) / DAY);
  return { original: user.examDate, adjusted, delayDays: months.length, months, daysLeft, countdown: daysLeft >= 0 && daysLeft <= COUNTDOWN_DAYS };
}

export const fmtDate = (d: Date) => d.toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
export const fmtMonth = (m: string) => { const [y, mm] = m.split("-"); return `tháng ${Number(mm)}/${y}`; };

/** Quy đổi % đúng của bài kiểm tra đầu vào sang band ước tính */
export function placementBand(score: number, total: number) {
  const p = total ? score / total : 0;
  const table: [number, number][] = [[0.93, 7], [0.85, 6.5], [0.75, 6], [0.65, 5.5], [0.55, 5], [0.45, 4.5], [0.3, 4], [0, 3.5]];
  return table.find(([min]) => p >= min)![1];
}
