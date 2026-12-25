"use server";
import { isObjectiveSkill } from "@/lib/stats";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { requireAdmin, requireRoot } from "@/lib/session";
import { isRoot } from "@/lib/config";
import { parseQuestions, isScored, questionsToText, type Question } from "@/lib/questions";
import { roundIelts } from "@/lib/band";
import { seedSampleData } from "@/lib/sample-data";
import { buildSections, Section } from "@/lib/sections";
import { WEEKS, WEEKLY_ROUTINE, DAYS } from "@/lib/roadmap";
import { notifyGraded, notifyAssignment, sendDailyReminders, sendEmail } from "@/lib/email";

const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const opt = (fd: FormData, k: string) => s(fd, k) || null;

// ---------- Người dùng & quyền admin ----------
export async function createStudent(fd: FormData) {
  await requireAdmin();
  const email = s(fd, "email").toLowerCase();
  const password = s(fd, "password");
  if (!email) return;
  const data: any = { name: opt(fd, "name") };
  if (password) data.passwordHash = await bcrypt.hash(password, 10);
  const ex = await prisma.user.findUnique({ where: { email } });
  await prisma.user.upsert({ where: { email }, update: { ...data, role: ex?.role === "ADMIN" ? "ADMIN" : "STUDENT" }, create: { email, ...data, role: "STUDENT" } });
  revalidatePath("/admin/users");
}

export async function bulkCreateStudents(fd: FormData) {
  await requireAdmin();
  // mỗi dòng: email, họ tên, mật khẩu
  const lines = s(fd, "list").split(/\r?\n/).map((l) => l.split(/[,\t|]/).map((x) => x.trim())).filter((c) => c[0]?.includes("@"));
  for (const [email, name, pw] of lines) {
    const data: any = { name: name || null };
    if (pw) data.passwordHash = await bcrypt.hash(pw, 10);
    const ex = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    await prisma.user.upsert({ where: { email: email.toLowerCase() }, update: { ...data, role: ex?.role === "ADMIN" ? "ADMIN" : "STUDENT" }, create: { email: email.toLowerCase(), ...data, role: "STUDENT" } });
  }
  revalidatePath("/admin/users");
}

export async function resetPassword(userId: string, fd: FormData) {
  await requireAdmin();
  const pw = s(fd, "password");
  if (!pw) return;
  await prisma.user.update({ where: { id: userId }, data: { passwordHash: await bcrypt.hash(pw, 10) } });
  revalidatePath("/admin/users");
}

export async function setRole(userId: string, role: "ADMIN" | "STUDENT" | "USER") {
  const me = await requireAdmin();
  const u = await prisma.user.findUnique({ where: { id: userId } });
  if (!u || isRoot(u.email)) return; // không đổi quyền admin gốc
  // chỉ admin gốc được cấp/bỏ quyền admin; admin thường chỉ đổi qua lại người dùng thường ↔ học sinh
  if ((role === "ADMIN" || u.role === "ADMIN") && !isRoot(me.email)) return;
  await prisma.user.update({ where: { id: userId }, data: { role } });
  revalidatePath("/admin/users");
  revalidatePath(`/admin/students/${userId}`);
}

export async function addAdminEmail(fd: FormData) {
  await requireRoot();
  const email = s(fd, "email").toLowerCase();
  if (!email.includes("@")) return;
  await prisma.user.upsert({ where: { email }, update: { role: "ADMIN" }, create: { email, role: "ADMIN" } });
  revalidatePath("/admin/users");
}

export async function deleteUser(userId: string) {
  await requireRoot();
  const u = await prisma.user.findUnique({ where: { id: userId } });
  if (!u || isRoot(u.email)) return;
  await prisma.user.delete({ where: { id: userId } });
  revalidatePath("/admin/users");
}

export async function updateStudentBands(userId: string, fd: FormData) {
  await requireAdmin();
  const n = (k: string) => { const v = parseFloat(s(fd, k)); return isNaN(v) ? null : v; };
  const d = (k: string) => (s(fd, k) ? new Date(s(fd, k) + "T00:00:00+07:00") : null);
  await prisma.user.update({ where: { id: userId }, data: { startBand: n("startBand"), targetBand: n("targetBand"), roadmapStart: d("roadmapStart"), examDate: d("examDate") } });
  revalidatePath(`/admin/students/${userId}`);
}

// ---------- Từ vựng ----------
const allowed = (fd: FormData) => (s(fd, "visibility") === "SELECTED" ? fd.getAll("allowedUserIds").map(String).filter(Boolean) : []);

export async function saveVocabSet(fd: FormData) {
  await requireAdmin();
  const id = s(fd, "id");
  const data = { title: s(fd, "title"), topic: s(fd, "topic"), level: s(fd, "level"), exam: s(fd, "exam") || "GENERAL", description: opt(fd, "description"), visibility: s(fd, "visibility") || "PUBLIC", allowedUserIds: allowed(fd), published: fd.get("published") === "on" };
  const set = id ? await prisma.vocabSet.update({ where: { id }, data }) : await prisma.vocabSet.create({ data });
  revalidatePath("/admin/vocab");
  redirect(`/admin/vocab/${set.id}`);
}

export async function deleteVocabSet(id: string) {
  await requireAdmin();
  await prisma.vocabSet.delete({ where: { id } });
  revalidatePath("/admin/vocab");
  redirect("/admin/vocab");
}

const WORD_COLS = ["word", "ipa", "pos", "meaningVi", "definition", "example", "collocations", "synonyms", "wordFamily", "imageUrl"] as const;

export async function importWords(setId: string, fd: FormData) {
  await requireAdmin();
  const text = s(fd, "list");
  const replace = fd.get("replace") === "on";
  const rows = text.split(/\r?\n/).filter((l) => l.trim()).map((l) => (l.includes("\t") ? l.split("\t") : l.split("|")).map((c) => c.trim()));
  const data = rows
    .filter((r) => r[0] && r[3] && r[0].toLowerCase() !== "word")
    .map((r, i) => {
      const o: any = { setId, order: i };
      WORD_COLS.forEach((k, idx) => { o[k] = r[idx] || null; });
      return o;
    });
  if (replace) await prisma.word.deleteMany({ where: { setId } });
  const start = await prisma.word.count({ where: { setId } });
  await prisma.word.createMany({ data: data.map((d) => ({ ...d, order: start + d.order })) });
  revalidatePath(`/admin/vocab/${setId}`);
}

export async function saveWord(setId: string, fd: FormData) {
  await requireAdmin();
  const id = s(fd, "id");
  const data: any = {};
  WORD_COLS.forEach((k) => { data[k] = opt(fd, k); });
  if (!data.word || !data.meaningVi) return;
  if (id) await prisma.word.update({ where: { id }, data });
  else await prisma.word.create({ data: { ...data, setId, order: await prisma.word.count({ where: { setId } }) } });
  revalidatePath(`/admin/vocab/${setId}`);
}

export async function deleteWord(setId: string, id: string) {
  await requireAdmin();
  await prisma.word.delete({ where: { id } });
  revalidatePath(`/admin/vocab/${setId}`);
}

// ---------- Ngữ pháp ----------
export type SaveState = { error?: string; ok?: string } | undefined;

export async function saveGrammar(_: SaveState, fd: FormData): Promise<SaveState> {
  await requireAdmin();
  const id = s(fd, "id");
  const { questions, errors } = parseQuestions(s(fd, "exercises"));
  if (errors.length) return { error: errors.join("\n") };
  const data = {
    title: s(fd, "title"), topic: s(fd, "topic"), level: s(fd, "level"), content: s(fd, "content"),
    commonErrors: opt(fd, "commonErrors"), videoUrl: opt(fd, "videoUrl"), exercises: questions as any,
    published: fd.get("published") === "on", order: parseInt(s(fd, "order")) || 0, visibility: s(fd, "visibility") || "PUBLIC", allowedUserIds: allowed(fd),
  };
  const g = id ? await prisma.grammarLesson.update({ where: { id }, data }) : await prisma.grammarLesson.create({ data });
  revalidatePath("/admin/grammar");
  if (!id) redirect(`/admin/grammar/${g.id}`);
  return { ok: `Đã lưu (${questions.filter(isScored).length} câu)` };
}

export async function deleteGrammar(id: string) {
  await requireAdmin();
  await prisma.grammarLesson.delete({ where: { id } });
  redirect("/admin/grammar");
}

// ---------- Đề thi / bài luyện ----------
export type TestInput = {
  id?: string; title: string; exam: string; skill: string; kind: string; questionType?: string; timeLimit?: number | null;
  instructions?: string; tips?: string; sampleAnswer?: string; visibility: string; allowedUserIds: string[]; isPlacement: boolean; published: boolean;
  setId?: string | null; // thuộc bộ đề
  tags?: string[];       // nhãn lọc ở trang Luyện tập
  grammarIds?: string[]; // gắn vào bài ngữ pháp (hiện ở mục "Bài tập thêm" của bài đó)
  sections: Section[];
};

export async function saveTestJson(input: TestInput): Promise<{ error?: string; ok?: string; id?: string }> {
  await requireAdmin();
  if (!input.title.trim()) return { error: "Chưa nhập tên đề" };
  if (!input.sections.length) return { error: "Đề cần ít nhất 1 part" };
  const objective = isObjectiveSkill(input.skill);
  const { sections, all, errors } = buildSections(input.sections);
  if (objective && errors.length) return { error: errors.join("\n") };
  if (objective && !all.some(isScored)) return { error: "Đề chấm tự động cần ít nhất 1 câu hỏi có đáp án" };
  const first = sections[0];
  // đề trong bộ đề dùng chung chế độ hiển thị của bộ đề
  const tset = input.setId ? await prisma.testSet.findUnique({ where: { id: input.setId } }) : null;
  const vis = tset ? { visibility: tset.visibility, allowedUserIds: tset.allowedUserIds } : { visibility: input.visibility || "PUBLIC", allowedUserIds: input.visibility === "SELECTED" ? input.allowedUserIds ?? [] : [] };
  const data = {
    title: input.title.trim(), exam: input.exam || "GENERAL", skill: input.skill as any, kind: input.kind as any,
    questionType: input.questionType || null, timeLimit: input.timeLimit || null, instructions: input.instructions || null,
    tips: input.tips || null, sampleAnswer: input.sampleAnswer || null, ...vis,
    setId: tset?.id ?? null, ...(tset && !input.id ? { setOrder: await prisma.test.count({ where: { setId: tset.id } }) } : {}),
    isPlacement: !!input.isPlacement, published: !!input.published,
    tags: [...new Set((input.tags ?? []).map((x) => x.trim()).filter(Boolean))], grammarIds: input.grammarIds ?? [],
    // các cột cũ giữ theo part đầu tiên (tương thích bản trước)
    passage: first.passage || null, audioUrl: first.audioUrl || null, imageUrl: first.imageUrl || null,
    questions: (objective ? all : []) as any, sections: sections as any,
  };
  const t = input.id ? await prisma.test.update({ where: { id: input.id }, data }) : await prisma.test.create({ data });
  revalidatePath("/admin/tests");
  revalidatePath(`/practice/${t.id}`);
  for (const g of t.grammarIds) revalidatePath(`/grammar/${g}`);
  if (tset) revalidatePath(`/admin/sets/${tset.id}`);
  return { ok: `Đã lưu: ${sections.length} part, ${all.filter(isScored).length} câu hỏi chấm tự động`, id: t.id };
}

export async function duplicateTest(id: string) {
  await requireAdmin();
  const t = await prisma.test.findUnique({ where: { id } });
  if (!t) return;
  const { id: _id, createdAt, ...rest } = t;
  const copy = await prisma.test.create({ data: { ...rest, questions: rest.questions as any, sections: rest.sections as any, title: `${t.title} (bản sao)`, published: false } });
  redirect(`/admin/tests/${copy.id}`);
}

export async function deleteTest(id: string) {
  await requireAdmin();
  await prisma.test.delete({ where: { id } });
  redirect("/admin/tests");
}

// ---------- Chấm bài ----------
export async function gradeAttempt(attemptId: string, fd: FormData) {
  const admin = await requireAdmin();
  const att = await prisma.attempt.findUnique({ where: { id: attemptId }, include: { test: { select: { exam: true } } } });
  if (!att) return;
  if (att.test?.exam !== "IELTS") {
    // bài luyện chung / chứng chỉ khác: chấm thang 10
    const g = parseFloat(s(fd, "grade"));
    await prisma.attempt.update({
      where: { id: attemptId },
      data: { grade: isNaN(g) ? null : Math.min(10, Math.max(0, g)), band: null, feedback: opt(fd, "feedback"), status: "GRADED", gradedById: admin.id, gradedAt: new Date() },
    });
    await notifyGraded(attemptId);
    revalidatePath("/admin/grading");
    redirect("/admin/grading");
  }
  const keys = ["TR", "CC", "LR", "GRA", "FC", "P"];
  const criteria: Record<string, number> = {};
  for (const k of keys) { const v = parseFloat(s(fd, `c_${k}`)); if (!isNaN(v)) criteria[k] = v; }
  const vals = Object.values(criteria);
  const override = parseFloat(s(fd, "band"));
  const band = !isNaN(override) ? override : vals.length ? roundIelts(vals.reduce((a, b) => a + b, 0) / vals.length) : null;
  await prisma.attempt.update({
    where: { id: attemptId },
    data: { criteria, band, feedback: opt(fd, "feedback"), status: "GRADED", gradedById: admin.id, gradedAt: new Date() },
  });
  await notifyGraded(attemptId);
  revalidatePath("/admin/grading");
  redirect("/admin/grading");
}

export async function addCommentTemplate(fd: FormData) {
  await requireAdmin();
  const text = s(fd, "text");
  if (text) await prisma.commentTemplate.create({ data: { text } });
  revalidatePath("/admin/settings");
}

export async function deleteCommentTemplate(id: string) {
  await requireAdmin();
  await prisma.commentTemplate.delete({ where: { id } });
  revalidatePath("/admin/settings");
}

// ---------- Giao bài (lộ trình) ----------
const vnDate = (v: string, time = "00:00") => (v ? new Date(`${v}T${time}:00+07:00`) : null);

export async function createAssignment(fd: FormData) {
  await requireAdmin();
  const kind = s(fd, "kind") || "TEST"; // TEST | SET | GRAMMAR | VOCAB | CUSTOM
  const target = s(fd, `target_${kind}`);
  const students = fd.getAll("students").map(String).filter(Boolean);
  const base = {
    kind, title: s(fd, "title"), note: opt(fd, "note"), link: opt(fd, "link"),
    startAt: vnDate(s(fd, "startAt")), dueAt: vnDate(s(fd, "dueAt"), "23:59"),
    testId: kind === "TEST" ? target || null : null, grammarLessonId: kind === "GRAMMAR" ? target || null : null, vocabSetId: kind === "VOCAB" ? target || null : null,
    testSetId: kind === "SET" ? target || null : null,
  };
  if (!base.title) {
    if (base.testId) base.title = (await prisma.test.findUnique({ where: { id: base.testId } }))?.title ?? "Bài luyện";
    else if (base.grammarLessonId) base.title = (await prisma.grammarLesson.findUnique({ where: { id: base.grammarLessonId } }))?.title ?? "Ngữ pháp";
    else if (base.testSetId) base.title = "Bộ đề: " + ((await prisma.testSet.findUnique({ where: { id: base.testSetId } }))?.title ?? "");
    else if (base.vocabSetId) base.title = "Học bộ từ: " + ((await prisma.vocabSet.findUnique({ where: { id: base.vocabSetId } }))?.title ?? "");
    else base.title = "Nhiệm vụ";
  }
  const targets: (string | null)[] = fd.get("allStudents") === "on" || students.length === 0 ? [null] : students;
  // giao đề "chỉ học sinh được chỉ định" cho ai thì tự thêm người đó vào danh sách được xem
  const ids = targets.filter(Boolean) as string[];
  if (ids.length) {
    const grant = async (item: { visibility: string; allowedUserIds: string[] } | null, update: (allowedUserIds: string[]) => Promise<unknown>) => {
      if (item?.visibility === "SELECTED") await update([...new Set([...item.allowedUserIds, ...ids])]);
    };
    if (base.testId) await grant(await prisma.test.findUnique({ where: { id: base.testId } }), (x) => prisma.test.update({ where: { id: base.testId! }, data: { allowedUserIds: x } }));
    if (base.testSetId) {
      const st = await prisma.testSet.findUnique({ where: { id: base.testSetId } });
      await grant(st, async (x) => { await prisma.testSet.update({ where: { id: st!.id }, data: { allowedUserIds: x } }); await prisma.test.updateMany({ where: { setId: st!.id }, data: { allowedUserIds: x } }); });
    }
    if (base.grammarLessonId) await grant(await prisma.grammarLesson.findUnique({ where: { id: base.grammarLessonId } }), (x) => prisma.grammarLesson.update({ where: { id: base.grammarLessonId! }, data: { allowedUserIds: x } }));
    if (base.vocabSetId) await grant(await prisma.vocabSet.findUnique({ where: { id: base.vocabSetId } }), (x) => prisma.vocabSet.update({ where: { id: base.vocabSetId! }, data: { allowedUserIds: x } }));
  }
  for (const studentId of targets) {
    const a = await prisma.assignment.create({ data: { ...base, studentId } });
    if (fd.get("notify") === "on") await notifyAssignment(a.title, a.studentId, a.dueAt);
    if (studentId) revalidatePath(`/admin/students/${studentId}`);
  }
  revalidatePath("/admin/assignments");
}

export async function deleteAssignment(id: string) {
  await requireAdmin();
  const a = await prisma.assignment.delete({ where: { id } });
  revalidatePath("/admin/assignments");
  if (a.studentId) revalidatePath(`/admin/students/${a.studentId}`);
}

/** Tạo nhanh lộ trình mẫu 12 tuần (mỗi ngày 1 task) cho 1 học sinh, bắt đầu từ ngày chọn */
export async function generateRoadmap(userId: string, fd: FormData) {
  await requireAdmin();
  const u = await prisma.user.findUnique({ where: { id: userId } });
  if (!u) return;
  const startStr = s(fd, "start") || (u.roadmapStart ? new Date(u.roadmapStart.getTime() + 7 * 3600e3).toISOString().slice(0, 10) : new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10));
  const weeks = Math.min(12, Math.max(1, parseInt(s(fd, "weeks")) || 12));
  const start = new Date(`${startStr}T00:00:00+07:00`);
  const data = [];
  for (let w = 0; w < weeks; w++) {
    const wk = WEEKS[w];
    for (let d = 0; d < 7; d++) {
      const r = WEEKLY_ROUTINE[d];
      const day = new Date(start.getTime() + (w * 7 + d) * 86400000);
      data.push({
        kind: "CUSTOM", studentId: userId, title: `Tuần ${w + 1} · ${DAYS[d]}: ${r.skill.split(":")[0]}`,
        note: `Từ vựng: ${r.vocab} (chủ đề ${wk.topic})\nNgữ pháp: ${r.grammar} – ${wk.grammar}\nKỹ năng: ${r.skill}\nNộp: ${r.submit}`,
        startAt: day, dueAt: new Date(day.getTime() + 86400000 - 60000),
      });
    }
  }
  await prisma.assignment.createMany({ data });
  if (!u.roadmapStart) await prisma.user.update({ where: { id: userId }, data: { roadmapStart: start } });
  revalidatePath(`/admin/students/${userId}`);
  redirect(`/admin/students/${userId}?roadmap=${data.length}`);
}

export async function clearStudentTasks(userId: string) {
  await requireAdmin();
  await prisma.assignment.deleteMany({ where: { studentId: userId } });
  revalidatePath(`/admin/students/${userId}`);
}

// ---------- Dữ liệu mẫu ----------
export async function loadSampleData() {
  await requireAdmin();
  await seedSampleData(prisma);
  revalidatePath("/admin/settings");
  redirect("/admin/settings?seeded=1");
}

// ---------- Email ----------
export async function sendRemindersNow(fd: FormData) {
  await requireAdmin();
  const n = await sendDailyReminders({ onlyInactiveToday: fd.get("all") !== "on" });
  revalidatePath("/admin/emails");
  redirect(`/admin/emails?sent=${n}`);
}

export async function sendTestEmail() {
  const me = await requireAdmin();
  await sendEmail(me.email, "hi english! Email thử", "<p>Nếu bạn đọc được email này thì cấu hình gửi email đã chạy tốt.</p>");
  revalidatePath("/admin/emails");
  redirect("/admin/emails?test=1");
}

// ---------- Bộ đề (gồm 2–4 kỹ năng) ----------
export async function saveTestSet(fd: FormData) {
  await requireAdmin();
  const id = s(fd, "id");
  const data = {
    title: s(fd, "title") || "Bộ đề mới", exam: s(fd, "exam") || "IELTS", description: opt(fd, "description"),
    kind: (s(fd, "kind") || "MOCK") as any, visibility: s(fd, "visibility") || "PUBLIC", allowedUserIds: allowed(fd),
    published: fd.get("published") === "on",
  };
  const set = id ? await prisma.testSet.update({ where: { id }, data }) : await prisma.testSet.create({ data });
  // các bài trong bộ đề dùng chung chế độ hiển thị
  await prisma.test.updateMany({ where: { setId: set.id }, data: { visibility: set.visibility, allowedUserIds: set.allowedUserIds } });
  revalidatePath("/admin/sets");
  revalidatePath(`/admin/sets/${set.id}`);
  if (!id) redirect(`/admin/sets/${set.id}`);
}

export async function deleteTestSet(id: string) {
  await requireAdmin();
  await prisma.testSet.delete({ where: { id } }); // các bài bên trong vẫn giữ, chỉ tách khỏi bộ đề
  redirect("/admin/sets");
}

export async function addTestToSet(setId: string, fd: FormData) {
  await requireAdmin();
  const testId = s(fd, "testId");
  const set = await prisma.testSet.findUnique({ where: { id: setId } });
  if (!set || !testId) return;
  const n = await prisma.test.count({ where: { setId } });
  await prisma.test.update({ where: { id: testId }, data: { setId, setOrder: n, visibility: set.visibility, allowedUserIds: set.allowedUserIds } });
  revalidatePath(`/admin/sets/${setId}`);
}

export async function removeTestFromSet(testId: string) {
  await requireAdmin();
  const t = await prisma.test.findUnique({ where: { id: testId } });
  await prisma.test.update({ where: { id: testId }, data: { setId: null } });
  if (t?.setId) revalidatePath(`/admin/sets/${t.setId}`);
}

export async function moveTestInSet(testId: string, dir: number) {
  await requireAdmin();
  const t = await prisma.test.findUnique({ where: { id: testId } });
  if (!t?.setId) return;
  const list = await prisma.test.findMany({ where: { setId: t.setId }, orderBy: [{ setOrder: "asc" }, { createdAt: "asc" }], select: { id: true } });
  const i = list.findIndex((x) => x.id === testId);
  const j = i + dir;
  if (j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  await prisma.$transaction(list.map((x, k) => prisma.test.update({ where: { id: x.id }, data: { setOrder: k } })));
  revalidatePath(`/admin/sets/${t.setId}`);
}

/** Giáo viên đánh dấu xong (hoặc bỏ) một task giúp học sinh */
export async function adminSetTaskDone(assignmentId: string, userId: string, done: boolean) {
  await requireAdmin();
  if (done) await prisma.assignmentDone.upsert({ where: { assignmentId_userId: { assignmentId, userId } }, update: {}, create: { assignmentId, userId, byAdmin: true } });
  else await prisma.assignmentDone.deleteMany({ where: { assignmentId, userId } });
  revalidatePath(`/admin/students/${userId}`);
}

// ---------- Thêm bài tập cho bài ngữ pháp có sẵn ----------
/** Thêm câu hỏi vào cuối phần bài tập của 1 bài ngữ pháp (không phải nhập lại lý thuyết) */
export async function appendGrammarExercises(_: SaveState, fd: FormData): Promise<SaveState> {
  await requireAdmin();
  const g = await prisma.grammarLesson.findUnique({ where: { id: s(fd, "lessonId") } });
  if (!g) return { error: "Chọn bài ngữ pháp" };
  const add = parseQuestions(s(fd, "exercises"));
  if (add.errors.length) return { error: add.errors.join("\n") };
  if (!add.questions.some(isScored)) return { error: "Chưa có câu hỏi nào có đáp án" };
  // ghép văn bản cũ + mới rồi đọc lại để mã câu hỏi không bị trùng
  const text = [questionsToText(g.exercises as unknown as Question[]), s(fd, "exercises")].filter(Boolean).join("\n");
  const { questions, errors } = parseQuestions(text);
  if (errors.length) return { error: errors.join("\n") };
  await prisma.grammarLesson.update({ where: { id: g.id }, data: { exercises: questions as any } });
  revalidatePath("/admin/grammar");
  revalidatePath(`/grammar/${g.id}`);
  return { ok: `Đã thêm ${add.questions.filter(isScored).length} câu vào "${g.title}" (bài này giờ có ${questions.filter(isScored).length} câu)` };
}

/** Tạo bài tập tổng hợp trộn câu hỏi của nhiều bài ngữ pháp (thành loại "Bài tập" ở trang Luyện tập) */
export async function createGrammarMix(_: SaveState, fd: FormData): Promise<SaveState> {
  await requireAdmin();
  const ids = fd.getAll("lessonIds").map(String).filter(Boolean);
  const title = s(fd, "title");
  if (!title) return { error: "Chưa nhập tên bài tập" };
  if (!ids.length) return { error: "Chọn ít nhất 1 bài ngữ pháp" };
  const perLesson = parseInt(s(fd, "perLesson")) || 0; // 0 = lấy hết
  const copy = fd.get("copy") === "on";
  const extra = s(fd, "extra");
  const lessons = await prisma.grammarLesson.findMany({ where: { id: { in: ids } }, orderBy: [{ order: "asc" }, { createdAt: "asc" }] });
  const sections: Section[] = [];
  if (copy) {
    for (const l of lessons) {
      let qs = (l.exercises as unknown as Question[]).filter((q) => q.type !== "HEADER" && !q.group); // khối CLOZE tính là 1 đơn vị
      if (perLesson > 0) qs = [...qs].sort(() => Math.random() - 0.5).slice(0, perLesson);
      if (qs.length) sections.push({ id: `g${sections.length + 1}`, title: l.title, questionsText: questionsToText(qs), files: [], links: [] });
    }
  }
  if (extra) sections.push({ id: `g${sections.length + 1}`, title: copy ? "Câu hỏi thêm" : "Bài tập", questionsText: extra, files: [], links: [] });
  if (!sections.length) return { error: "Bài tập đang trống: tích \"Chép câu có sẵn\" hoặc gõ thêm câu hỏi" };
  const { sections: built, all, errors } = buildSections(sections);
  if (errors.length) return { error: errors.join("\n") };
  const vis = s(fd, "visibility") || "PUBLIC";
  const t = await prisma.test.create({
    data: {
      title, exam: "GENERAL", skill: "GENERAL", kind: "PRACTICE", questionType: "Ngữ pháp tổng hợp",
      tags: ["Ngữ pháp", ...new Set(lessons.map((l) => l.topic))], grammarIds: lessons.map((l) => l.id),
      visibility: vis, allowedUserIds: vis === "SELECTED" ? fd.getAll("allowedUserIds").map(String).filter(Boolean) : [],
      questions: all as any, sections: built as any, published: true,
    },
  });
  revalidatePath("/practice");
  for (const l of lessons) revalidatePath(`/grammar/${l.id}`);
  redirect(`/admin/tests/${t.id}`);
}
