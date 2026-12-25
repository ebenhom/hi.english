import { cache } from "react";
import { prisma } from "./db";
import { avg, roundIelts } from "./band";
import { vnDay } from "./session";

export const SKILLS = ["LISTENING", "READING", "WRITING", "SPEAKING"] as const;
export const SKILL_LABEL: Record<string, string> = { LISTENING: "Listening", READING: "Reading", WRITING: "Writing", SPEAKING: "Speaking", GENERAL: "Bài tập" };
export { isObjectiveSkill } from "./sections";
export const SKILL_COLOR: Record<string, string> = { LISTENING: "#8FB6D8", READING: "#5F86A6", WRITING: "#243A5E", SPEAKING: "#E0A100" };

export async function getStudentStats(userId: string) {
  const attempts = await prisma.attempt.findMany({
    where: { userId, band: { not: null }, testId: { not: null } },
    orderBy: { createdAt: "asc" },
    select: { id: true, skill: true, band: true, createdAt: true, test: { select: { title: true, kind: true } } },
  });
  const bySkill: Record<string, { all: number | null; last3: number | null; count: number }> = {};
  for (const s of SKILLS) {
    const bands = attempts.filter((a) => a.skill === s).map((a) => a.band!);
    bySkill[s] = { all: avg(bands), last3: avg(bands.slice(-3)), count: bands.length };
  }
  const skillAvgs = SKILLS.map((s) => bySkill[s].all).filter((x): x is number => x != null);
  const skillLast3 = SKILLS.map((s) => bySkill[s].last3).filter((x): x is number => x != null);
  const overall = skillAvgs.length ? roundIelts(avg(skillAvgs)!) : null;
  const overallLast3 = skillLast3.length ? roundIelts(avg(skillLast3)!) : null;

  const general = await prisma.attempt.findMany({
    where: { userId, band: null, grade: { not: null }, testId: { not: null } },
    select: { grade: true },
  });
  const generalAvg = avg(general.map((g) => g.grade!));
  const [learned, due, days, pending] = await Promise.all([
    prisma.wordProgress.count({ where: { userId, box: { gte: 3 } } }),
    prisma.wordProgress.count({ where: { userId, dueAt: { lte: new Date() } } }),
    prisma.activityDay.findMany({ where: { userId }, select: { day: true }, orderBy: { day: "desc" }, take: 400 }),
    prisma.attempt.count({ where: { userId, status: "SUBMITTED" } }),
  ]);

  return { generalAvg, generalCount: general.length, attempts, bySkill, overall, overallLast3, complete: skillAvgs.length === 4, learned, due, streak: calcStreak(days.map((d) => d.day)), pending, totalDays: days.length };
}

export function calcStreak(daysDesc: string[]) {
  const set = new Set(daysDesc);
  let streak = 0;
  let d = new Date();
  if (!set.has(vnDay(d))) d = new Date(d.getTime() - 86400000); // hôm nay chưa học thì tính từ hôm qua
  while (set.has(vnDay(d))) {
    streak++;
    d = new Date(d.getTime() - 86400000);
  }
  return streak;
}

export async function getLeaderboard() {
  const users = await prisma.user.findMany({
    where: { role: "STUDENT" },
    select: {
      id: true, name: true, email: true,
      _count: { select: { attempts: true, activityDays: true } },
      wordProgress: { where: { box: { gte: 3 } }, select: { id: true } },
    },
  });
  return users
    .map((u) => ({ id: u.id, name: u.name || u.email.split("@")[0], xp: u._count.attempts * 10 + u._count.activityDays * 5 + u.wordProgress.length * 2 }))
    .sort((a, b) => b.xp - a.xp);
}

export const getAssignmentsFor = cache(getAssignmentsForRaw);

async function getAssignmentsForRaw(userId: string) {
  const u = await prisma.user.findUnique({ where: { id: userId }, select: { role: true } });
  // task "giao cho tất cả" chỉ dành cho học sinh, không dành cho người dùng thường
  const where = u?.role === "USER" ? { studentId: userId } : { OR: [{ studentId: null }, { studentId: userId }] };
  const list = await prisma.assignment.findMany({
    where,
    orderBy: [{ startAt: "asc" }, { dueAt: "asc" }, { createdAt: "asc" }],
    include: {
      test: { select: { id: true, title: true, skill: true } }, grammarLesson: { select: { id: true, title: true } }, vocabSet: { select: { id: true, title: true } },
      testSet: { select: { id: true, title: true, tests: { select: { id: true } } } },
      done: { where: { userId }, select: { doneAt: true, note: true, files: true, links: true, byAdmin: true } },
    },
  });
  const attempts = await prisma.attempt.findMany({ where: { userId }, select: { testId: true, grammarLessonId: true, createdAt: true } });
  return list.map((a) => {
    const auto = a.testId
      ? attempts.some((t) => t.testId === a.testId && t.createdAt >= a.createdAt)
      : a.grammarLessonId
        ? attempts.some((t) => t.grammarLessonId === a.grammarLessonId && t.createdAt >= a.createdAt)
        : a.testSet
          ? a.testSet.tests.length > 0 && a.testSet.tests.every((x) => attempts.some((t) => t.testId === x.id && t.createdAt >= a.createdAt))
          : false;
    const done = auto || a.done.length > 0;
    const href = a.test ? `/practice/${a.test.id}` : a.testSet ? `/practice/set/${a.testSet.id}` : a.grammarLesson ? `/grammar/${a.grammarLesson.id}` : a.vocabSet ? `/vocab/${a.vocabSet.id}` : a.link || "";
    // bộ từ: xong khi làm hết các dạng luyện + trò chơi của bộ (completeVocabMode)
    // việc khác (không có bài trên web): học sinh nộp bài/minh chứng để hoàn thành
    const manual = a.kind === "CUSTOM" || (!a.testId && !a.grammarLessonId && !a.testSetId && !a.vocabSetId);
    const submission = a.done[0] ?? null;
    return { ...a, done, manual, href, submission };
  });
}
