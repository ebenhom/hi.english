export default function VideoEmbed({ url }: { url: string }) {
  const m = url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  if (!m) return <a href={url} target="_blank" className="link">Xem video</a>;
  return (
    <div className="aspect-video overflow-hidden rounded-2xl">
      <iframe className="h-full w-full" src={`https://www.youtube.com/embed/${m[1]}`} allowFullScreen title="Video bài học" />
    </div>
  );
}
