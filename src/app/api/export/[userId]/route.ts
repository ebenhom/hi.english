import { auth } from "@/auth";
import { prisma } from "@/lib/db";

export async function GET(_: Request, { params }: { params: Promise<{ userId: string }> }) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") return new Response("Forbidden", { status: 403 });
  const { userId } = await params;
  const u = await prisma.user.findUnique({ where: { id: userId } });
  if (!u) return new Response("Not found", { status: 404 });
  const rows = await prisma.attempt.findMany({ where: { userId }, orderBy: { createdAt: "asc" }, include: { test: true, grammarLesson: true } });
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const lines = [
    ["Ngày", "Bài", "Kỹ năng", "Chế độ", "Số câu đúng", "Tổng câu", "Band", "Trạng thái", "Nhận xét"].map(esc).join(","),
    ...rows.map((a) => [a.createdAt.toISOString().slice(0, 10), a.test?.title ?? a.grammarLesson?.title, a.skill ?? "GRAMMAR", a.mode, a.score, a.total, a.band, a.status, a.feedback].map(esc).join(",")),
  ];
  const name = (u.name || u.email).replace(/[^\w]+/g, "_");
  return new Response("﻿" + lines.join("\n"), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="bao-cao-${name}.csv"` } });
}
