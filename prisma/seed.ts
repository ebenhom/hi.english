// Chạy: npm run db:seed  (nạp dữ liệu mẫu vào database)
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { seedSampleData } from "../src/lib/sample-data";

const prisma = new PrismaClient();

async function main() {
  await seedSampleData(prisma);
  if (process.env.LOCAL_DEMO === "1") {
    // tài khoản dùng thử khi chạy trên máy
    const admin = process.env.ROOT_ADMIN_EMAIL || "phanhnguyen342@gmail.com";
    const accounts = [
      { email: admin.toLowerCase(), name: "Admin", pw: "admin", role: "ADMIN" as const },
      { email: "hocsinh@hienglish.local", name: "Học sinh thử", pw: "123", role: "STUDENT" as const },
      { email: "user@hienglish.local", name: "Người dùng thường", pw: "123", role: "USER" as const },
    ];
    for (const a of accounts) {
      const exists = await prisma.user.findUnique({ where: { email: a.email } });
      if (!exists) await prisma.user.create({ data: { email: a.email, name: a.name, role: a.role, passwordHash: await bcrypt.hash(a.pw, 10), targetBand: 6.5 } });
    }
    // học sinh thử: có ngày thi sau 10 ngày (để thấy đếm ngược) và vài task mẫu
    const st = await prisma.user.findUnique({ where: { email: "hocsinh@hienglish.local" } });
    if (st && (await prisma.assignment.count({ where: { studentId: st.id } })) === 0) {
      const day = 86400000;
      const now = Date.now();
      await prisma.user.update({ where: { id: st.id }, data: { startBand: 5, roadmapStart: new Date(now - 14 * day), examDate: new Date(now + 10 * day) } });
      const reading = await prisma.test.findFirst({ where: { title: { startsWith: "Reading mini" } } });
      const writing = await prisma.test.findFirst({ where: { title: "IELTS Writing full test (Task 1 + Task 2)" } });
      const vocab = await prisma.vocabSet.findFirst();
      await prisma.assignment.createMany({
        data: [
          { kind: "TEST", studentId: st.id, testId: reading?.id, title: reading?.title ?? "Reading", startAt: new Date(now - day), dueAt: new Date(now + day) },
          { kind: "TEST", studentId: st.id, testId: writing?.id, title: "Writing full test", note: "Viết trực tiếp hoặc nộp file/link Google Docs.", startAt: new Date(now), dueAt: new Date(now + 3 * day) },
          { kind: "VOCAB", studentId: st.id, vocabSetId: vocab?.id, title: "Học bộ từ: " + (vocab?.title ?? ""), startAt: new Date(now), dueAt: new Date(now + 2 * day) },
          { kind: "CUSTOM", studentId: st.id, title: "Nghe 1 podcast tiếng Anh 15 phút", link: "https://www.bbc.co.uk/learningenglish", startAt: new Date(now), dueAt: new Date(now + day) },
        ],
      });
    }
  }
}

main()
  .then(() => console.log("✓ Đã nạp dữ liệu mẫu"))
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
