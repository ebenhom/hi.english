import { prisma } from "@/lib/db";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const f = await prisma.fileAsset.findUnique({ where: { id } });
  if (!f) return new Response("Not found", { status: 404 });
  const inline = /^(audio|video|image)\/|pdf/.test(f.mime);
  return new Response(new Uint8Array(f.data), {
    headers: {
      "Content-Type": f.mime,
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(f.name)}`,
      "Cache-Control": "private, max-age=86400",
    },
  });
}
