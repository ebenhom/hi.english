export default function StatCard({ label, value, sub, dark }: { label: string; value: React.ReactNode; sub?: React.ReactNode; dark?: boolean }) {
  return (
    <div className={dark ? "rounded-2xl bg-midnight p-5 text-white" : "card"}>
      <div className={`text-xs font-semibold uppercase tracking-wide ${dark ? "text-ocean" : "text-denim"}`}>{label}</div>
      <div className="mt-1 text-3xl font-bold">{value}</div>
      {sub && <div className={`mt-1 text-xs ${dark ? "text-powder" : "text-denim"}`}>{sub}</div>}
    </div>
  );
}
