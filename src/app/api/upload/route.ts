// Tải file lên khi chưa cấu hình Cloudinary: lưu vào database (tối đa 4MB/file)
import { auth } from "@/auth";
import { prisma } from "@/lib/db";

export const MAX_DB_FILE = 4 * 1024 * 1024;

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Cần đăng nhập để tải file" }, { status: 401 });
  const fd = await req.formData();
  const f = fd.get("file");
  if (!(f instanceof File)) return Response.json({ error: "Không có file" }, { status: 400 });
  if (f.size > MAX_DB_FILE) return Response.json({ error: "File lớn hơn 4MB. Hãy gắn link Google Drive hoặc cấu hình Cloudinary." }, { status: 413 });
  const a = await prisma.fileAsset.create({
    data: { ownerId: session.user.id, name: f.name || "file", mime: f.type || "application/octet-stream", size: f.size, data: Buffer.from(await f.arrayBuffer()) },
  });
  return Response.json({ url: `/api/file/${a.id}`, name: a.name, mime: a.mime });
}
