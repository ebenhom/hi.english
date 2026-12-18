import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { rangeResponse } from "@/lib/range";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return new Response("Unauthorized", { status: 401 });
  const { id } = await params;
  const a = await prisma.attempt.findUnique({ where: { id }, select: { userId: true, audioData: true, audioMime: true } });
  if (!a?.audioData) return new Response("Not found", { status: 404 });
  if (a.userId !== session.user.id && session.user.role !== "ADMIN") return new Response("Forbidden", { status: 403 });
  return rangeResponse(req, new Uint8Array(a.audioData), { "Content-Type": a.audioMime || "audio/webm", "Cache-Control": "private, max-age=3600" });
}
