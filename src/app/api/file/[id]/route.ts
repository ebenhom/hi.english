import { prisma } from "@/lib/db";
import { rangeResponse } from "@/lib/range";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const f = await prisma.fileAsset.findUnique({ where: { id } });
  if (!f) return new Response("Not found", { status: 404 });
  const inline = /^(audio|video|image)\/|pdf/.test(f.mime);
  return rangeResponse(req, new Uint8Array(f.data), {
    "Content-Type": f.mime,
    "Content-Disposition": `${inline ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(f.name)}`,
    "Cache-Control": "private, max-age=86400",
  });
}
