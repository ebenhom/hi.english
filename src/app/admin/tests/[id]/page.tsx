import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { deleteTest, duplicateTest, type TestInput } from "@/lib/actions/admin";
import { getSections } from "@/lib/sections";
import { questionsToText } from "@/lib/questions";
import ConfirmButton from "@/components/ConfirmButton";
import TestEditor from "@/components/TestEditor";
import { studentOptions } from "@/lib/students";

export const dynamic = "force-dynamic";

export default async function EditTest({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ skill?: string; set?: string; tag?: string; grammar?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const t = id === "new" ? null : await prisma.test.findUnique({ where: { id } });
  if (id !== "new" && !t) notFound();
  const setId = t ? t.setId : sp.set || null;
  const [tset, students, grammarLessons] = await Promise.all([setId ? prisma.testSet.findUnique({ where: { id: setId } }) : null, studentOptions(), prisma.grammarLesson.findMany({ orderBy: [{ order: "asc" }, { createdAt: "asc" }], select: { id: true, title: true } })]);
  const initial: TestInput = t
    ? {
        id: t.id, title: t.title, exam: t.exam, skill: t.skill, kind: t.kind, questionType: t.questionType ?? "", timeLimit: t.timeLimit,
        instructions: t.instructions ?? "", tips: t.tips ?? "", sampleAnswer: t.sampleAnswer ?? "", visibility: t.visibility, allowedUserIds: t.allowedUserIds, setId: t.setId, isPlacement: t.isPlacement, published: t.published, tags: t.tags, grammarIds: t.grammarIds,
        sections: getSections(t).map((s) => ({ ...s, questionsText: s.questionsText ?? questionsToText((s.questions ?? []).map((q) => ({ ...q }))), questions: undefined, files: s.files ?? [], links: s.links ?? [] })),
      }
    : {
        title: tset ? `${tset.title} – ${({ READING: "Reading", LISTENING: "Listening", WRITING: "Writing", SPEAKING: "Speaking", GENERAL: "Bài tập" } as Record<string, string>)[sp.skill || "READING"]}` : "",
        tags: sp.tag ? [sp.tag] : [], grammarIds: sp.grammar ? [sp.grammar] : [],
        exam: tset?.exam ?? (sp.skill === "GENERAL" ? "GENERAL" : "IELTS"), skill: sp.skill || "READING", kind: tset?.kind ?? "PRACTICE", questionType: "", timeLimit: null, instructions: "", tips: "", sampleAnswer: "",
        visibility: "PUBLIC", allowedUserIds: [], setId: tset?.id ?? null, isPlacement: false, published: true,
        sections: [{ id: "s1", title: `${({ READING: "Passage", LISTENING: "Part", WRITING: "Task", SPEAKING: "Part", GENERAL: "Phần" } as Record<string, string>)[sp.skill || "READING"] ?? "Part"} 1`, questionsText: "", files: [], links: [] }],
      };
  return (
    <div className="space-y-4">
      {tset ? <Link href={`/admin/sets/${tset.id}`} className="link text-sm">← Bộ đề: {tset.title}</Link> : <Link href="/admin/tests" className="link text-sm">← Đề & bài luyện</Link>}
      <h1 className="h1">{t ? `Sửa: ${t.title}` : "Tạo đề mới"}</h1>
      <TestEditor initial={initial} students={students} setTitle={tset?.title} grammarLessons={grammarLessons} />
      {t && (
        <div className="flex gap-3">
          <Link href={`/practice/${t.id}`} className="btn-secondary">Xem như học sinh</Link>
          <form action={duplicateTest.bind(null, t.id)}><button className="btn-secondary">Nhân bản đề</button></form>
          <form action={deleteTest.bind(null, t.id)}><ConfirmButton message="Xóa đề này? Bài làm cũ của học sinh vẫn được giữ.">Xóa đề</ConfirmButton></form>
        </div>
      )}
    </div>
  );
}
