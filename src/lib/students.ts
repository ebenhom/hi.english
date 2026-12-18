import { prisma } from "./db";

/** Danh sách học sinh để chọn (giao task, chỉ định người được xem) */
export async function studentOptions() {
  const list = await prisma.user.findMany({ where: { role: "STUDENT" }, orderBy: [{ name: "asc" }, { email: "asc" }], select: { id: true, name: true, email: true } });
  return list.map((s) => ({ id: s.id, name: s.name ? `${s.name} (${s.email})` : s.email }));
}
