// Small circular completeness indicator. Replaces the per-field ✓/● clutter
// with a single at-a-glance signal.
export default function ProgressRing({ done, total, size = 40, stroke = 4 }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const pct = total ? done / total : 0;
  const complete = done === total && total > 0;
  const color = complete ? "#059669" : "#f59e0b"; // emerald / amber

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e2e8f0" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - pct)}
          style={{ transition: "stroke-dashoffset 0.3s ease" }}
        />
      </svg>
      <span className="absolute text-[10px] font-bold" style={{ color: complete ? "#059669" : "#64748b" }}>
        {complete ? "✓" : `${done}/${total}`}
      </span>
    </div>
  );
}
