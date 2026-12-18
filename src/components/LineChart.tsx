// Biểu đồ đường đơn giản bằng SVG (không cần thư viện)
type Point = { x: number; y: number; label?: string };
type Series = { name: string; color: string; points: Point[] };

export default function LineChart({ series, height = 220 }: { series: Series[]; height?: number }) {
  const W = 640, H = height, P = 32;
  const all = series.flatMap((s) => s.points);
  if (!all.length) return <p className="muted py-10 text-center">Chưa có dữ liệu. Hãy làm bài luyện đầu tiên!</p>;
  const minX = Math.min(...all.map((p) => p.x)), maxX = Math.max(...all.map((p) => p.x));
  const minY = Math.min(3, Math.floor(Math.min(...all.map((p) => p.y)))), maxY = 9;
  const sx = (x: number) => P + (maxX === minX ? (W - 2 * P) / 2 : ((x - minX) / (maxX - minX)) * (W - 2 * P));
  const sy = (y: number) => H - P - ((y - minY) / (maxY - minY)) * (H - 2 * P);
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Biểu đồ band theo thời gian">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((b) => b >= minY).map((b) => (
          <g key={b}>
            <line x1={P} x2={W - P} y1={sy(b)} y2={sy(b)} stroke="#EDF4FA" />
            <text x={4} y={sy(b) + 4} fontSize="11" fill="#5F86A6">{b}</text>
          </g>
        ))}
        {series.map((s) => (
          <g key={s.name}>
            <polyline fill="none" stroke={s.color} strokeWidth={2.5} points={s.points.map((p) => `${sx(p.x)},${sy(p.y)}`).join(" ")} />
            {s.points.map((p, i) => (
              <circle key={i} cx={sx(p.x)} cy={sy(p.y)} r={4} fill={s.color}>
                <title>{`${s.name}: ${p.y}${p.label ? " – " + p.label : ""}`}</title>
              </circle>
            ))}
          </g>
        ))}
      </svg>
      <div className="mt-2 flex flex-wrap gap-4 text-xs">
        {series.map((s) => (
          <span key={s.name} className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />{s.name}</span>
        ))}
      </div>
    </div>
  );
}
