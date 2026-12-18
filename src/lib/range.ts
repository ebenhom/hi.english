// Trả file theo từng đoạn (HTTP Range) để trình phát audio/video tua được
export function rangeResponse(req: Request, data: Uint8Array, headers: Record<string, string>) {
  const size = data.byteLength;
  const range = req.headers.get("range");
  const base = { ...headers, "Accept-Ranges": "bytes" };
  const m = range?.match(/bytes=(\d*)-(\d*)/);
  if (!m || (!m[1] && !m[2])) return new Response(data as unknown as BodyInit, { headers: { ...base, "Content-Length": String(size) } });
  let start = m[1] ? parseInt(m[1]) : size - parseInt(m[2]);
  let end = m[1] && m[2] ? parseInt(m[2]) : size - 1;
  start = Math.max(0, start); end = Math.min(size - 1, end);
  if (start > end || start >= size) return new Response(null, { status: 416, headers: { ...base, "Content-Range": `bytes */${size}` } });
  return new Response(data.slice(start, end + 1) as unknown as BodyInit, {
    status: 206,
    headers: { ...base, "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": String(end - start + 1) },
  });
}
