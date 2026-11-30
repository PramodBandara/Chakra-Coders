export function RatingBadge({ average, count }: { average: number; count: number }) {
  const label = count > 0 ? average.toFixed(1) : "–";
  return (
    <span className="inline-flex items-baseline gap-1 rounded bg-[#121212] px-1.5 py-0.5 text-white" title={count > 0 ? `${count} ratings` : "No ratings yet"}>
      <span className="text-[11px] font-bold text-[#f5c518]">★</span>
      <span className="text-sm font-semibold tabular-nums">{label}</span>
      <span className="text-[10px] text-white/70">/10</span>
    </span>
  );
}
