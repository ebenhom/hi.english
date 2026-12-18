// Vercel Cron gọi đường dẫn này mỗi ngày (xem vercel.json) để gửi email nhắc học
import { sendDailyReminders } from "@/lib/email";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new Response("Unauthorized", { status: 401 });
  const sent = await sendDailyReminders({ onlyInactiveToday: true });
  return Response.json({ sent });
}
