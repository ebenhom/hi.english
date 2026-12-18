"use server";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/session";

/** Lưu tiến trình làm bài (tự động, vài giây một lần) */
export async function saveProgress(key: string, data: unknown) {
  const u = await getSessionUser();
  if (!u || key.length > 80) return;
  const json = JSON.stringify(data ?? null);
  if (json.length > 200_000) return; // tránh lưu dữ liệu quá lớn
  await prisma.progress.upsert({
    where: { userId_key: { userId: u.id, key } },
    update: { data: JSON.parse(json) },
    create: { userId: u.id, key, data: JSON.parse(json) },
  });
}

export async function clearProgress(key: string) {
  const u = await getSessionUser();
  if (!u) return;
  await prisma.progress.deleteMany({ where: { userId: u.id, key } });
}
