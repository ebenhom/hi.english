import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { googleEnabled, isRoot } from "@/lib/config";

declare module "next-auth" {
  interface Session {
    user: { id: string; email: string; name?: string | null; image?: string | null; role: "USER" | "STUDENT" | "ADMIN" };
  }
}

const providers: any[] = [
  Credentials({
    credentials: { email: {}, password: {} },
    async authorize(creds) {
      const email = String(creds?.email || "").toLowerCase().trim();
      const password = String(creds?.password || "");
      if (!email || !password) return null;
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user?.passwordHash) return null;
      const ok = await bcrypt.compare(password, user.passwordHash);
      if (!ok) return null;
      return { id: user.id, email: user.email, name: user.name, image: user.image };
    },
  }),
];
if (googleEnabled) providers.push(Google({ allowDangerousEmailAccountLinking: true }));

export const { handlers, auth, signIn, signOut } = NextAuth({
  // Trên máy (npm run dev) chưa có AUTH_SECRET thì dùng tạm chuỗi này; khi lên Vercel bắt buộc đặt AUTH_SECRET
  secret: process.env.AUTH_SECRET || (process.env.NODE_ENV !== "production" ? "local-dev-secret-chi-dung-tren-may-hi-english-2026" : undefined),
  trustHost: true,
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers,
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google" && user.email) {
        const email = user.email.toLowerCase();
        await prisma.user.upsert({
          where: { email },
          update: { image: user.image ?? undefined, name: undefined },
          create: { email, name: user.name, image: user.image, role: isRoot(email) ? "ADMIN" : "USER" },
        });
      }
      return true;
    },
    async jwt({ token }) {
      if (!token.email) return token;
      const email = token.email.toLowerCase();
      const u = await prisma.user.findUnique({ where: { email }, select: { id: true, role: true, name: true } });
      if (u) {
        if (isRoot(email) && u.role !== "ADMIN") await prisma.user.update({ where: { id: u.id }, data: { role: "ADMIN" } });
        token.uid = u.id;
        token.role = isRoot(email) ? "ADMIN" : u.role;
        token.name = u.name ?? token.name;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.uid as string;
        (session.user as any).role = (token.role as string) || "USER";
      }
      return session;
    },
  },
});
