// A distinct, labeled section for one Excel component. Shows whether it is
// required and whether it has been filled in — reinforcing that the format is
// a standardized checklist.
export default function Field({ label, required = false, filled, hint, children }) {
  return (
    <section
      className={`rounded-xl border p-4 transition ${
        required && !filled
          ? "border-amber-300 bg-amber-50/40"
          : "border-slate-200 bg-white"
      }`}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <h3 className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
            {label}
          </h3>
          {required ? (
            <span className="text-[10px] font-semibold text-rose-500 bg-rose-50 px-1.5 py-0.5 rounded">
              Required
            </span>
          ) : (
            <span className="text-[10px] font-medium text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
              Optional
            </span>
          )}
        </div>
        {filled ? (
          <span className="text-emerald-600 text-sm" title="Filled in">✓</span>
        ) : required ? (
          <span className="text-amber-500 text-sm" title="Still needed">●</span>
        ) : null}
      </div>
      {hint && <p className="text-xs text-slate-400 mb-2">{hint}</p>}
      {children}
    </section>
  );
}
