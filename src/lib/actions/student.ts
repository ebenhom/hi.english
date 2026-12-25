"use server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUser, touchActivity, getSessionUser } from "@/lib/session";
import { canSee } from "@/lib/access";
import { getAssignmentsFor } from "@/lib/stats";
import { placementBand } from "@/lib/goals";
import { gradeAnswers, answerLabel, Question } from "@/lib/questions";
import { rawToBand } from "@/lib/band";
import { usesBand, toGrade } from "@/lib/exams";
import { PRACTICE_MODES, requiredModes, modesKey, type ModesDone } from "@/lib/vocab-modes";

const INTERVAL_DAYS = [0, 1, 3, 7, 14, 30];

export async function reviewWord(wordId: string, correct: boolean, mistake?: { mode: string; prompt: string; yourAnswer: string }) {
  const u = await getSessionUser();
  if (!u) return { box: 0 }; // khách chưa đăng nhập: không lưu tiến độ
  if (!correct && mistake) await saveVocabMistake(u.id, wordId, mistake);
  const prev = await prisma.wordProgress.findUnique({ where: { userId_wordId: { userId: u.id, wordId } } });
  const box = correct ? Math.min(5, (prev?.box ?? 0) + 1) : 0;
  const dueAt = new Date(Date.now() + (correct ? INTERVAL_DAYS[box] * 86400000 : 10 * 60000));
  await prisma.wordProgress.upsert({
    where: { userId_wordId: { userId: u.id, wordId } },
    update: { box, dueAt, correct: { increment: correct ? 1 : 0 }, wrong: { increment: correct ? 0 : 1 } },
    create: { userId: u.id, wordId, box, dueAt, correct: correct ? 1 : 0, wrong: correct ? 0 : 1 },
  });
  await touchActivity(u.id);
  return { box };
}

/** Làm sai bài từ vựng → lưu vào sổ lỗi sai (mỗi từ + mỗi dạng bài chỉ giữ 1 dòng chưa xử lý) */
async function saveVocabMistake(userId: string, wordId: string, m: { mode: string; prompt: string; yourAnswer: string }) {
  const w = await prisma.word.findUnique({ where: { id: wordId }, include: { set: { select: { id: true, title: true } } } });
  if (!w) return;
  const source = `Từ vựng: ${w.set.title}`;
  const question = `[${m.mode}] ${m.prompt}`.slice(0, 500);
  const data = { yourAnswer: m.yourAnswer.slice(0, 200) || "(bỏ trống)", createdAt: new Date() };
  const old = await prisma.mistake.findFirst({ where: { userId, source, question, resolved: false }, select: { id: true } });
  if (old) await prisma.mistake.update({ where: { id: old.id }, data });
  else await prisma.mistake.create({
    data: {
      userId, kind: "VOCAB", source, sourceUrl: `/vocab/${w.set.id}`, question, ...data,
      correctAnswer: `${w.word}${w.ipa ? ` ${w.ipa}` : ""} – ${w.meaningVi}`,
      explanation: w.example ? `Ví dụ: ${w.example}` : w.definition,
    },
  });
}

export async function addPersonalWord(fd: FormData) {
  const u = await requireUser();
  const word = String(fd.get("word") || "").trim();
  const meaning = String(fd.get("meaning") || "").trim();
  if (!word || !meaning) return;
  await prisma.personalWord.create({ data: { userId: u.id, word, meaning, note: String(fd.get("note") || "") || null } });
  revalidatePath("/vocab/my");
}

export async function deletePersonalWord(id: string) {
  const u = await requireUser();
  await prisma.personalWord.deleteMany({ where: { id, userId: u.id } });
  revalidatePath("/vocab/my");
}

/** Nộp bài trắc nghiệm (Reading, Listening, ngữ pháp): chấm tự động, lưu câu sai vào sổ lỗi sai */
export async function submitObjective(input: { testId?: string; grammarLessonId?: string; answers: Record<string, string>; durationSec: number; mode: string }) {
  const u = await getSessionUser();
  let questions: Question[] = [];
  let skill: "READING" | "LISTENING" | null = null;
  let source = "";
  let ielts = false;
  let placement = false;
  let sourceUrl = "";
  let testTags: string[] = [];
  if (input.testId) {
    const t = await prisma.test.findUnique({ where: { id: input.testId } });
    if (!t || !canSee(t, u)) throw new Error("Không tìm thấy đề");
    questions = t.questions as unknown as Question[];
    placement = t.isPlacement;
    skill = t.skill === "LISTENING" ? "LISTENING" : t.skill === "READING" ? "READING" : null; // đề tự do không tính vào điểm 4 kỹ năng
    ielts = usesBand(t.exam);
    source = t.title;
    sourceUrl = `/practice/${t.id}`;
    testTags = t.tags;
  } else if (input.grammarLessonId) {
    const g = await prisma.grammarLesson.findUnique({ where: { id: input.grammarLessonId } });
    if (!g || !canSee(g, u)) throw new Error("Không tìm thấy bài");
    questions = g.exercises as unknown as Question[];
    source = `Ngữ pháp: ${g.title}`;
    sourceUrl = `/grammar/${g.id}`;
  }
  const { score, total, details } = gradeAnswers(questions, input.answers);
  const band = skill && ielts ? rawToBand(skill, score, total) : null;
  const grade = toGrade(score, total);
  const estimate = placement ? placementBand(score, total) : null;
  if (!u) return { attemptId: null, score, total, band, grade, estimate, saved: false }; // khách: chấm nhưng không lưu
  const attempt = await prisma.attempt.create({
    data: {
      userId: u.id,
      testId: input.testId ?? null,
      grammarLessonId: input.grammarLessonId ?? null,
      skill: skill ?? undefined,
      mode: input.mode,
      answers: input.answers,
      score, total, band, grade,
      durationSec: input.durationSec,
      status: "GRADED",
      gradedAt: new Date(),
    },
  });
  const wrong = details.filter((d) => !d.correct).map((d) => questions.find((q) => q.id === d.id)!);
  if (wrong.length) {
    await prisma.mistake.createMany({
      data: wrong.map((q) => ({
        userId: u.id, source, sourceUrl, kind: input.grammarLessonId ? "GRAMMAR" : (testTags.includes("Ngữ pháp") ? "GRAMMAR" : testTags.includes("Từ vựng") ? "VOCAB" : "TEST"),
        question: q.prompt || "(câu hỏi)",
        yourAnswer: answerLabel(q, input.answers[q.id]),
        correctAnswer: answerLabel(q, q.answer?.split("/")[0]),
        explanation: q.explanation ?? null,
      })),
    });
  }
  await markAssignmentsDone(u.id, input.testId, input.grammarLessonId);
  await touchActivity(u.id);
  revalidatePath("/dashboard");
  return { attemptId: attempt.id, score, total, band, grade, estimate, saved: true };
}

async function markAssignmentsDone(userId: string, testId?: string, grammarLessonId?: string) {
  if (!testId && !grammarLessonId) return;
  const list = await prisma.assignment.findMany({
    where: { OR: [{ studentId: null }, { studentId: userId }], ...(testId ? { testId } : { grammarLessonId }) },
    select: { id: true },
  });
  for (const a of list) {
    await prisma.assignmentDone.upsert({ where: { assignmentId_userId: { assignmentId: a.id, userId } }, update: {}, create: { assignmentId: a.id, userId } });
  }
}

export type ResponseItem = { question: string; audioUrl?: string; transcript?: string };
export type Response = { sectionId: string; essay?: string; audioUrl?: string; transcript?: string; items?: ResponseItem[] };

/** Nộp bài Writing hoặc Speaking để giáo viên chấm: làm trên web, tải file lên và/hoặc gắn link */
export async function submitProductive(input: {
  testId: string; responses: Response[]; attachments: { name: string; url: string; mime?: string }[]; links: string[]; durationSec: number; mode: string;
}) {
  const u = await getSessionUser();
  if (!u) return { error: "Hãy đăng nhập để nộp bài cho giáo viên chấm." };
  const t = await prisma.test.findUnique({ where: { id: input.testId } });
  if (!t || !canSee(t, u)) return { error: "Không tìm thấy đề" };
  const responses = input.responses
    .map((r) => ({ ...r, items: r.items?.filter((x) => x.audioUrl) }))
    .filter((r) => r.essay?.trim() || r.audioUrl || r.items?.length);
  if (!responses.length && !input.attachments.length && !input.links.length) return { error: "Bài nộp đang trống: hãy viết/ghi âm, tải file lên hoặc gắn link." };
  const first = responses[0];
  const attempt = await prisma.attempt.create({
    data: {
      userId: u.id, testId: t.id, skill: t.skill, mode: input.mode,
      essay: responses.length === 1 ? first?.essay || null : null,
      audioUrl: responses.length === 1 ? first?.audioUrl || null : null,
      transcript: responses.length === 1 ? first?.transcript || null : null,
      responses: responses as any, attachments: input.attachments as any, links: input.links as any,
      durationSec: input.durationSec,
      status: "SUBMITTED",
    },
  });
  await markAssignmentsDone(u.id, t.id);
  await touchActivity(u.id);
  revalidatePath("/dashboard");
  return { attemptId: attempt.id };
}

/** Nộp bài cho task "việc khác": ghi chú, file hoặc link. Nộp xong task tự hoàn thành. */
export async function submitTaskWork(assignmentId: string, input: { note: string; files: { name: string; url: string; mime?: string }[]; links: string[] }) {
  const u = await requireUser();
  const a = (await getAssignmentsFor(u.id)).find((x) => x.id === assignmentId);
  if (!a) return { error: "Không tìm thấy task" };
  const note = input.note.trim();
  if (!note && !input.files.length && !input.links.length) return { error: "Hãy viết vài dòng, tải file hoặc gắn link để nộp." };
  const data = { note: note || null, files: input.files as any, links: input.links as any, byAdmin: false, doneAt: new Date() };
  await prisma.assignmentDone.upsert({ where: { assignmentId_userId: { assignmentId, userId: u.id } }, update: data, create: { assignmentId, userId: u.id, ...data } });
  await touchActivity(u.id);
  revalidatePath("/roadmap");
  revalidatePath("/dashboard");
  return { ok: true };
}

/** Làm xong 1 dạng luyện/trò chơi của bộ từ. Làm hết mọi dạng thì bộ từ được tính hoàn thành (và task bộ từ tự xong). */
export async function completeVocabMode(setId: string, mode: string) {
  const u = await getSessionUser();
  if (!u || !(mode in PRACTICE_MODES)) return { done: {} as ModesDone, complete: false };
  const set = await prisma.vocabSet.findUnique({ where: { id: setId }, include: { words: { select: { word: true, example: true } } } });
  if (!set) return { done: {} as ModesDone, complete: false };
  const key = modesKey(setId);
  const old = await prisma.progress.findUnique({ where: { userId_key: { userId: u.id, key } } });
  const done: ModesDone = { ...((old?.data as ModesDone) ?? {}), [mode]: new Date().toISOString() };
  await prisma.progress.upsert({ where: { userId_key: { userId: u.id, key } }, update: { data: done as any }, create: { userId: u.id, key, data: done as any } });
  await touchActivity(u.id);
  const need = requiredModes(set.words);
  const complete = need.every((m) => done[m]);
  if (complete) {
    const tasks = await prisma.assignment.findMany({
      where: { vocabSetId: setId, OR: [{ studentId: u.id }, { studentId: null }], done: { none: { userId: u.id } } },
      select: { id: true, createdAt: true },
    });
    for (const t of tasks) {
      // mọi dạng phải làm sau ngày giao task
      if (need.every((m) => new Date(done[m]!) >= t.createdAt)) {
        await prisma.assignmentDone.upsert({ where: { assignmentId_userId: { assignmentId: t.id, userId: u.id } }, update: {}, create: { assignmentId: t.id, userId: u.id } });
      }
    }
    revalidatePath("/roadmap");
  }
  return { done, complete };
}

/** Lưu mục tiêu: band hiện tại, band mục tiêu, ngày bắt đầu, ngày thi */
export async function saveGoals(fd: FormData) {
  const u = await requireUser();
  const num = (k: string) => { const v = parseFloat(String(fd.get(k) || "")); return isNaN(v) ? null : v; };
  const d = (k: string) => { const v = String(fd.get(k) || ""); return v ? new Date(`${v}T00:00:00+07:00`) : null; };
  await prisma.user.update({ where: { id: u.id }, data: { startBand: num("startBand"), targetBand: num("targetBand"), roadmapStart: d("roadmapStart"), examDate: d("examDate") } });
  revalidatePath("/goals");
  revalidatePath("/dashboard");
}

export async function useEstimatedBand(band: number) {
  const u = await requireUser();
  await prisma.user.update({ where: { id: u.id }, data: { startBand: band } });
  revalidatePath("/goals");
}

export async function toggleMistake(id: string, resolved: boolean) {
  const u = await requireUser();
  await prisma.mistake.updateMany({ where: { id, userId: u.id }, data: { resolved } });
  revalidatePath("/mistakes");
}

export async function deleteMistake(id: string) {
  const u = await requireUser();
  await prisma.mistake.deleteMany({ where: { id, userId: u.id } });
  revalidatePath("/mistakes");
}

export async function toggleRoadmap(key: string) {
  const u = await requireUser();
  const me = await prisma.user.findUnique({ where: { id: u.id }, select: { roadmapDone: true, roadmapStart: true } });
  const done = new Set(me?.roadmapDone ?? []);
  if (done.has(key)) done.delete(key); else done.add(key);
  await prisma.user.update({ where: { id: u.id }, data: { roadmapDone: [...done], roadmapStart: me?.roadmapStart ?? new Date() } });
  if (done.has(key)) await touchActivity(u.id);
  revalidatePath("/roadmap");
}

export async function updateProfile(fd: FormData) {
  const u = await requireUser();
  await prisma.user.update({
    where: { id: u.id },
    data: { name: String(fd.get("name") || "") || null, emailReminders: fd.get("emailReminders") === "on" },
  });
  revalidatePath("/profile");
  revalidatePath("/dashboard");
}

export async function changePassword(fd: FormData) {
  const u = await requireUser();
  const bcrypt = (await import("bcryptjs")).default;
  const pw = String(fd.get("password") || "");
  if (!pw) return;
  await prisma.user.update({ where: { id: u.id }, data: { passwordHash: await bcrypt.hash(pw, 10) } });
  revalidatePath("/profile");
}

/** Đánh dấu đã hiểu mọi lỗi của 1 bài */
export async function resolveMistakesOf(source: string) {
  const u = await requireUser();
  await prisma.mistake.updateMany({ where: { userId: u.id, source, resolved: false }, data: { resolved: true } });
  revalidatePath("/mistakes");
}
