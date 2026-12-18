import { redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "@/auth";
import { prisma } from "./db";
import { isRoot } from "./config";

export function vnDay(d = new Date()) {
  // ngày theo giờ Việt Nam (UTC+7)
  return new Date(d.getTime() + 7 * 3600 * 1000).toISOString().slice(0, 10);
}

// cache(): trong 1 lần tải trang chỉ đọc phiên đăng nhập 1 lần (layout + trang dùng chung)
export const getSessionUser = cache(async () => {
  const session = await auth();
  if (!session?.user?.id) return null;
  return session.user;
});

export async function requireUser() {
  const u = await getSessionUser();
  if (!u) redirect("/login");
  return u;
}

export async function requireAdmin() {
  const u = await requireUser();
  if (u.role !== "ADMIN") redirect("/dashboard");
  return u;
}

export async function requireRoot() {
  const u = await requireAdmin();
  if (!isRoot(u.email)) redirect("/admin");
  return u;
}

/** Ghi nhận hôm nay có học (để tính chuỗi ngày học liên tục) */
export async function touchActivity(userId: string) {
  const day = vnDay();
  await prisma.activityDay.upsert({
    where: { userId_day: { userId, day } },
    update: {},
    create: { userId, day },
  });
  await prisma.user.update({ where: { id: userId }, data: { lastActiveAt: new Date() } });
}
