import { prisma } from "./db";

/** Đọc tiến trình đang làm dở (dùng trong trang server để truyền xuống) */
export async function loadProgress(userId: string | undefined | null, key: string) {
  if (!userId) return null;
  const p = await prisma.progress.findUnique({ where: { userId_key: { userId, key } } });
  return p ? { data: p.data as any, updatedAt: p.updatedAt.toISOString() } : null;
}
