import AutoTextarea from "./AutoTextarea.jsx";
import ProgressRing from "./ProgressRing.jsx";
import { fieldFilled, completedCount, REQUIRED_KEYS } from "../lib/completeness.js";

const inputCls =
  "w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent bg-white placeholder:text-slate-300";

// Label with a subtle amber dot only when a required field is still empty.
function Label({ children, required, empty }) {
  return (
    <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-1.5">
      {children}
      {required && empty && (
        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" title="Required — needs input" />
      )}
    </label>
  );
}

// A grouped section: a quiet heading and spacing, no heavy boxes.
function Group({ title, children }) {
  return (
    <div className="px-6 py-5">
      <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-4">
        {title}
      </h3>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

export default function HypothesisDrawer({
  hypothesis: h,
  questions,
  meta,
  onChange,
  onDelete,
  onClose,
}) {
  if (!h) return null;

  const set = (patch, opts) => onChange(h.id, patch, opts);
  const done = completedCount(h);

  function toggleQuestion(qid) {
    const current = h.clientQuestionIds || [];
    const next = current.includes(qid)
      ? current.filter((x) => x !== qid)
      : [...current, qid];
    set({ clientQuestionIds: next }, { immediate: true });
  }

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <div className="absolute inset-0 bg-slate-900/30 animate-fadein" onClick={onClose} />

      <aside className="relative w-full max-w-[560px] h-full bg-white shadow-2xl flex flex-col animate-slidein">
        {/* Header */}
        <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-100">
          <ProgressRing done={done} total={REQUIRED_KEYS.length} />
          <div className="min-w-0">
            <div className="text-sm font-semibold text-slate-800">
              Hypothesis #{h.number}
            </div>
            <div className="text-xs text-slate-400">
              {done === REQUIRED_KEYS.length
                ? "All required components filled"
                : `${REQUIRED_KEYS.length - done} required component${
                    REQUIRED_KEYS.length - done === 1 ? "" : "s"
                  } left`}
            </div>
          </div>
          <div className="ml-auto flex items-center gap-1">
            <button
              onClick={() => onDelete(h.id)}
              className="text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg px-2.5 py-1.5 text-sm"
              title="Delete hypothesis"
            >
              Delete
            </button>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg w-8 h-8 grid place-items-center"
              title="Close"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="overflow-y-auto thin-scroll flex-1 divide-y divide-slate-100">
          <Group title="Classification">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label required empty={!fieldFilled(h, "priority")}>Priority</Label>
                <select
                  className={inputCls}
                  value={h.priority}
                  onChange={(e) => set({ priority: e.target.value }, { immediate: true })}
                >
                  <option value="">Select…</option>
                  {meta.priorities.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label required empty={!fieldFilled(h, "status")}>Status</Label>
                <select
                  className={inputCls}
                  value={h.status}
                  onChange={(e) => set({ status: e.target.value }, { immediate: true })}
                >
                  <option value="">Select…</option>
                  {meta.statuses.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <Label required empty={!fieldFilled(h, "clientQuestionIds")}>
                Client question addressed
              </Label>
              {questions.length === 0 ? (
                <p className="text-xs text-slate-400 italic">
                  No key questions yet — add them on the Key Questions tab first.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {questions.map((q) => {
                    const on = (h.clientQuestionIds || []).includes(q.id);
                    return (
                      <button
                        key={q.id}
                        onClick={() => toggleQuestion(q.id)}
                        title={q.text}
                        className={`text-xs px-2.5 py-1.5 rounded-lg border transition ${
                          on
                            ? "border-blue-400 bg-blue-50 text-blue-700"
                            : "border-slate-200 text-slate-500 hover:border-slate-300"
                        }`}
                      >
                        Q{q.number}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </Group>

          <Group title="The hypothesis">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label required empty={!fieldFilled(h, "section")}>Section</Label>
                <input
                  className={inputCls}
                  value={h.section}
                  placeholder="e.g. Packaging"
                  onChange={(e) => set({ section: e.target.value })}
                />
              </div>
              <div>
                <Label required empty={!fieldFilled(h, "category")}>Category</Label>
                <input
                  className={inputCls}
                  value={h.category}
                  placeholder="e.g. Packaging structure"
                  onChange={(e) => set({ category: e.target.value })}
                />
              </div>
            </div>

            <div>
              <Label required empty={!fieldFilled(h, "hypothesis")}>Hypothesis</Label>
              <AutoTextarea
                className={inputCls}
                value={h.hypothesis}
                placeholder="State the hypothesis. Use new lines for sub-points."
                onChange={(v) => set({ hypothesis: v })}
              />
            </div>

            <div>
              <Label required empty={!fieldFilled(h, "observations")}>
                Observations / Reasons to believe
              </Label>
              <AutoTextarea
                className={inputCls}
                value={h.observations}
                placeholder="Why do we believe this? Evidence and reasoning."
                onChange={(v) => set({ observations: v })}
              />
            </div>
          </Group>

          <Group title="Validation & notes">
            <div>
              <Label required empty={!fieldFilled(h, "sources")}>
                To be validated with
              </Label>
              <div className="grid grid-cols-2 gap-2">
                {meta.sources.map((s) => {
                  const on = !!h.sources[s.key];
                  return (
                    <button
                      key={s.key}
                      onClick={() => set({ sources: { [s.key]: !on } }, { immediate: true })}
                      className={`text-sm rounded-lg border px-3 py-2 text-left transition ${
                        on
                          ? "border-emerald-400 bg-emerald-50 text-emerald-700 font-medium"
                          : "border-slate-200 text-slate-500 hover:border-slate-300"
                      }`}
                    >
                      {on ? "✓ " : ""}
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <Label>Comments</Label>
              <AutoTextarea
                className={inputCls}
                value={h.comments}
                placeholder="Optional notes."
                onChange={(v) => set({ comments: v })}
              />
            </div>
          </Group>
        </div>
      </aside>
    </div>
  );
}
