// Gửi email (nhắc học, báo bài mới, báo đã chấm) qua Gmail miễn phí.
// Cần 2 biến môi trường: GMAIL_USER và GMAIL_APP_PASSWORD (mật khẩu ứng dụng của Google).
// Chưa cấu hình thì email không gửi đi mà chỉ được lưu lại để xem ở Quản trị → Email nhắc học.
import nodemailer from "nodemailer";
import { prisma } from "./db";
import { vnDay } from "./session";
import { calcStreak, getAssignmentsFor } from "./stats";
import { getExamInfo } from "./goals";

export const emailEnabled = () => Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD);

export function siteUrl() {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

let transporter: nodemailer.Transporter | null = null;

export async function sendEmail(to: string, subject: string, html: string) {
  if (!emailEnabled()) {
    await prisma.emailLog.create({ data: { to, subject, html, status: "LOGGED" } });
    return { ok: false, logged: true };
  }
  try {
    transporter ??= nodemailer.createTransport({ service: "gmail", auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD } });
    await transporter.sendMail({ from: `"hi english!" <${process.env.GMAIL_USER}>`, to, subject, html });
    await prisma.emailLog.create({ data: { to, subject, html, status: "SENT" } });
    return { ok: true };
  } catch (e: any) {
    await prisma.emailLog.create({ data: { to, subject, html, status: "FAILED", error: String(e?.message || e).slice(0, 500) } });
    return { ok: false, error: e?.message };
  }
}

function layout(title: string, body: string) {
  const url = siteUrl();
  return `<div style="font-family:Arial,sans-serif;background:#EDF4FA;padding:24px">
  <div style="max-width:520px;margin:auto;background:#fff;border-radius:16px;overflow:hidden">
    <div style="background:#243A5E;color:#fff;padding:18px 24px;font-size:20px;font-weight:bold">hi english!</div>
    <div style="padding:24px;color:#243A5E;font-size:15px;line-height:1.6">
      <h2 style="margin:0 0 12px;font-size:18px">${title}</h2>
      ${body}
      <p style="margin-top:24px"><a href="${url}/dashboard" style="background:#243A5E;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:bold">Vào học ngay</a></p>
    </div>
    <div style="padding:12px 24px;font-size:12px;color:#5F86A6;background:#CFE3F1">Không muốn nhận email nhắc học? Tắt trong mục Hồ sơ trên web.</div>
  </div></div>`;
}

// tài khoản dùng thử (.local) không có hộp thư thật: chỉ bỏ qua khi đang gửi thật
const skip = (email: string) => emailEnabled() && email.endsWith(".local");

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** Nhắc học sinh chưa học hôm nay. Trả về số email đã tạo. */
export async function sendDailyReminders(opts: { onlyInactiveToday?: boolean } = { onlyInactiveToday: true }) {
  const today = vnDay();
  const students = await prisma.user.findMany({ where: { role: "STUDENT", emailReminders: true }, select: { id: true, email: true, name: true, examDate: true, roadmapStart: true } });
  let count = 0;
  for (const s of students) {
    if (skip(s.email)) continue;
    const days = await prisma.activityDay.findMany({ where: { userId: s.id }, select: { day: true }, orderBy: { day: "desc" }, take: 60 });
    if (opts.onlyInactiveToday && days[0]?.day === today) continue;
    const streak = calcStreak(days.map((d) => d.day));
    const due = await prisma.wordProgress.count({ where: { userId: s.id, dueAt: { lte: new Date() } } });
    const now = Date.now();
    const todo = (await getAssignmentsFor(s.id)).filter((a) => !a.done && (!a.startAt || a.startAt.getTime() <= now)).slice(0, 5);
    const exam = await getExamInfo(s);
    const items = [
      due ? `<li>Ôn lại <b>${due} từ vựng</b> đến hạn</li>` : "",
      ...todo.map((a) => `<li>Bài được giao: <b>${esc(a.title)}</b>${a.dueAt ? ` (hạn ${a.dueAt.toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })})` : ""}</li>`),
    ].filter(Boolean);
    const body = `<p>Hi ${esc(s.name || "bạn")}! Hôm nay bạn chưa luyện tiếng Anh. Chỉ cần 15 phút thôi nhé.</p>
      ${exam && exam.countdown ? `<p style="font-size:17px">Đếm ngược: còn <b>${exam.daysLeft} ngày</b> đến ngày thi (${exam.adjusted.toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}).</p>` : ""}
      ${streak ? `<p>Chuỗi ngày học hiện tại: <b>${streak} ngày</b>. Đừng để đứt chuỗi!</p>` : ""}
      ${items.length ? `<p>Việc cần làm:</p><ul>${items.join("")}</ul>` : "<p>Gợi ý: học 10 từ mới bằng flashcard và làm 1 bài luyện ngắn.</p>"}`;
    await sendEmail(s.email, "hi english! Hôm nay mình học chút nhé", layout("Đến giờ luyện tiếng Anh rồi!", body));
    count++;
  }
  return count;
}

export async function notifyAssignment(title: string, studentId: string | null, dueAt: Date | null) {
  const students = await prisma.user.findMany({ where: studentId ? { id: studentId, emailReminders: true } : { role: "STUDENT", emailReminders: true }, select: { email: true, name: true } });
  for (const s of students) {
    if (skip(s.email)) continue;
    const body = `<p>Hi ${esc(s.name || "bạn")}! Giáo viên vừa giao task mới trong lộ trình của bạn:</p><p style="font-size:17px"><b>${esc(title)}</b></p>${dueAt ? `<p>Hạn nộp: <b>${dueAt.toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}</b></p>` : ""}`;
    await sendEmail(s.email, `hi english! Bài mới: ${title}`, layout("Bạn có bài tập mới", body));
  }
}

export async function notifyGraded(attemptId: string) {
  const a = await prisma.attempt.findUnique({ where: { id: attemptId }, include: { user: true, test: true } });
  if (!a || !a.user.emailReminders || skip(a.user.email)) return;
  const score = a.band != null ? `Band ${a.band.toFixed(1)}` : a.grade != null ? `${a.grade}/10 điểm` : "";
  const body = `<p>Hi ${esc(a.user.name || "bạn")}! Bài <b>${esc(a.test?.title ?? "")}</b> của bạn đã được chấm${score ? `: <b>${score}</b>` : ""}.</p><p>Vào web để xem nhận xét chi tiết của giáo viên.</p>`;
  await sendEmail(a.user.email, "hi english! Bài của bạn đã được chấm", layout("Bài đã có nhận xét", body));
}
