// Slim, single-line gate status. Quiet until it matters.
export default function GateBar({ gate }) {
  if (gate.total === 0) {
    return (
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <span className="w-2 h-2 rounded-full bg-slate-300" />
        Add key questions to begin
      </div>
    );
  }

  const pct = Math.round((gate.addressed / gate.total) * 100);
  const done = gate.canProceed;

  return (
    <div className="flex items-center gap-3 text-sm">
      <span className={`w-2 h-2 rounded-full ${done ? "bg-emerald-500" : "bg-amber-400"}`} />
      <span className={done ? "text-emerald-700 font-medium" : "text-slate-600"}>
        {done
          ? `All ${gate.total} questions addressed`
          : `${gate.addressed}/${gate.total} questions addressed`}
      </span>
      <div className="w-32 h-1.5 rounded-full bg-slate-200 overflow-hidden">
        <div
          className={`h-full transition-all ${done ? "bg-emerald-500" : "bg-amber-400"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
