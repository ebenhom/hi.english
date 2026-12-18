"use server";
import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { signIn } from "@/auth";
import { prisma } from "@/lib/db";
import { isRoot } from "@/lib/config";

export type FormState = { error?: string; ok?: string } | undefined;

export async function loginAction(_: FormState, fd: FormData): Promise<FormState> {
  try {
    await signIn("credentials", {
      email: String(fd.get("email") || ""),
      password: String(fd.get("password") || ""),
      redirectTo: "/dashboard",
    });
  } catch (e) {
    if (e instanceof AuthError) return { error: "Email hoặc mật khẩu không đúng." };
    throw e; // để Next.js xử lý chuyển trang
  }
}

export async function registerAction(_: FormState, fd: FormData): Promise<FormState> {
  const name = String(fd.get("name") || "").trim();
  const email = String(fd.get("email") || "").toLowerCase().trim();
  const password = String(fd.get("password") || "");
  if (!name || !email) return { error: "Vui lòng nhập tên và email." };
  if (!password) return { error: "Vui lòng nhập mật khẩu." };
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing?.passwordHash) return { error: "Email này đã có tài khoản. Hãy đăng nhập." };
  const passwordHash = await bcrypt.hash(password, 10);
  if (existing) {
    // tài khoản do admin tạo trước (hoặc từng đăng nhập Google) → đặt mật khẩu
    await prisma.user.update({ where: { email }, data: { passwordHash, name: existing.name || name } });
  } else {
    await prisma.user.create({ data: { email, name, passwordHash, role: isRoot(email) ? "ADMIN" : "USER" } });
  }
  await signIn("credentials", { email, password, redirectTo: "/dashboard" });
}

export async function googleAction() {
  await signIn("google", { redirectTo: "/dashboard" });
}
