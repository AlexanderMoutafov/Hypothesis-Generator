// Project-level gate. Communicates that the standardized format must be fully
// addressed before the project can move forward.
export default function GateBanner({ gate }) {
  if (gate.total === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm text-slate-500">
        Add the project's <strong>key client questions</strong> to begin. You
        must address every question with a complete hypothesis before moving
        forward.
      </div>
    );
  }

  const pct = Math.round((gate.addressed / gate.total) * 100);

  if (gate.canProceed) {
    return (
      <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-5 py-3">
        <div className="flex items-center gap-2 text-emerald-800 font-semibold">
          <span className="text-lg">✓</span>
          All {gate.total} key questions addressed — you're cleared to move forward.
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-amber-300 bg-amber-50 px-5 py-3">
      <div className="flex items-center justify-between mb-2">
        <div className="text-amber-900 font-semibold">
          {gate.addressed} of {gate.total} key questions addressed — cannot move
          forward yet
        </div>
        <span className="text-xs font-semibold text-amber-700">{pct}%</span>
      </div>
      <div className="h-2 rounded-full bg-amber-200 overflow-hidden">
        <div
          className="h-full bg-amber-500 transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="text-xs text-amber-800 mt-2">
        {gate.unaddressed.length} question
        {gate.unaddressed.length === 1 ? "" : "s"} still need a complete
        hypothesis linked to {gate.unaddressed.length === 1 ? "it" : "them"}.
      </p>
    </div>
  );
}
