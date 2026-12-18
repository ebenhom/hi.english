"use client";
// Tải file lên: dùng Cloudinary nếu đã cấu hình (file lớn, video), nếu không thì lưu vào database (≤ 4MB)
export type Uploaded = { url: string; name: string; mime: string };

export async function uploadFile(file: File | Blob, name?: string): Promise<Uploaded> {
  const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const preset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
  const fname = name || (file instanceof File ? file.name : "file");
  if (cloud && preset) {
    const fd = new FormData();
    fd.append("file", file); fd.append("upload_preset", preset);
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/auto/upload`, { method: "POST", body: fd });
    const j = await res.json();
    if (!j.secure_url) throw new Error(j.error?.message || "Tải file lên lỗi");
    return { url: j.secure_url, name: fname, mime: file.type };
  }
  if (file.size > 4 * 1024 * 1024) throw new Error(`"${fname}" lớn hơn 4MB. Hãy gắn link Google Drive thay vì tải file, hoặc cấu hình Cloudinary.`);
  const fd = new FormData();
  fd.append("file", file, fname);
  const res = await fetch("/api/upload", { method: "POST", body: fd });
  const j = await res.json();
  if (!res.ok) throw new Error(j.error || "Tải file lên lỗi");
  return j;
}
