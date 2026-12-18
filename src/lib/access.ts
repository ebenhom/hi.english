// Quyền xem nội dung:
//   PUBLIC   = ai cũng dùng (kể cả chưa đăng nhập)
//   STUDENTS = chỉ học sinh và admin
//   SELECTED = chỉ những học sinh được admin chỉ định (và admin)
export type Role = "USER" | "STUDENT" | "ADMIN";
export type Viewer = { id: string; role: string } | null | undefined;

export const VISIBILITY = [
  { key: "PUBLIC", label: "Công khai (ai vào web cũng dùng được)" },
  { key: "STUDENTS", label: "Chỉ học sinh" },
  { key: "SELECTED", label: "Chỉ học sinh được chỉ định" },
] as const;

export const VISIBILITY_SHORT: Record<string, string> = { PUBLIC: "Công khai", STUDENTS: "Chỉ học sinh", SELECTED: "Học sinh chỉ định" };

export const ROLE_LABEL: Record<string, string> = { USER: "Người dùng thường", STUDENT: "Học sinh", ADMIN: "Admin" };

export const isStudentLike = (role?: string | null) => role === "STUDENT" || role === "ADMIN";

/** Điều kiện Prisma: nội dung người này được thấy */
export function visibleWhere(u: Viewer): object {
  if (!u) return { visibility: "PUBLIC" };
  if (u.role === "ADMIN") return {};
  const open = u.role === "STUDENT" ? ["PUBLIC", "STUDENTS"] : ["PUBLIC"];
  return { OR: [{ visibility: { in: open } }, { visibility: "SELECTED", allowedUserIds: { has: u.id } }] };
}

export function canSee(item: { visibility: string; allowedUserIds?: string[] | null }, u: Viewer) {
  if (item.visibility === "PUBLIC") return true;
  if (!u) return false;
  if (u.role === "ADMIN") return true;
  if (item.visibility === "STUDENTS") return u.role === "STUDENT";
  if (item.visibility === "SELECTED") return !!item.allowedUserIds?.includes(u.id);
  return false;
}
