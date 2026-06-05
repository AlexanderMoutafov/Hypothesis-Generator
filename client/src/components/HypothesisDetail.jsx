import Field from "./Field.jsx";
import AutoTextarea from "./AutoTextarea.jsx";
import { CompleteBadge } from "./badges.jsx";
import { fieldFilled, completedCount, REQUIRED_KEYS } from "../lib/completeness.js";

const inputCls =
  "w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white";

export default function HypothesisDetail({
  hypothesis: h,
  questions,
  meta,
  onChange,
  onDelete,
}) {
  if (!h) {
    return (
      <div className="bg-white rounded-xl border border-dashed border-slate-300 shadow-sm h-[calc(100vh-180px)] grid place-items-center text-center px-8">
        <div className="text-slate-400">
          <p className="text-lg font-medium mb-1">Select a hypothesis</p>
          <p className="text-sm">
            Pick one from the list to fill in the standardized format, or add a
            new one.
          </p>
        </div>
      </div>
    );
  }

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
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col max-h-[calc(100vh-180px)]">
      {/* Header */}
      <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold uppercase tracking-wide text-slate-400">
            Hypothesis #{h.number}
          </span>
          <CompleteBadge done={done} total={REQUIRED_KEYS.length} />
        </div>
        <button
          onClick={() => onDelete(h.id)}
          className="text-slate-300 hover:text-rose-500 text-sm"
          title="Delete hypothesis"
        >
          ✕ Delete
        </button>
      </div>

      {/* Distinct component sections */}
      <div className="overflow-y-auto thin-scroll flex-1 p-4 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Priority" required filled={fieldFilled(h, "priority")}>
            <select
              className={inputCls}
              value={h.priority}
              onChange={(e) => set({ priority: e.target.value }, { immediate: true })}
            >
              <option value="">Select priority…</option>
              {meta.priorities.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </Field>

          <Field label="Status" required filled={fieldFilled(h, "status")}>
            <select
              className={inputCls}
              value={h.status}
              onChange={(e) => set({ status: e.target.value }, { immediate: true })}
            >
              <option value="">Select status…</option>
              {meta.statuses.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </Field>
        </div>

        <Field
          label="Client question addressed"
          required
          filled={fieldFilled(h, "clientQuestionIds")}
          hint="Link this hypothesis to one or more key client questions."
        >
          {questions.length === 0 ? (
            <p className="text-xs text-slate-400 italic">
              No key questions yet — add them in the left panel first.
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
                    className={`text-xs px-2.5 py-1.5 rounded-lg border max-w-[220px] text-left transition ${
                      on
                        ? "border-blue-400 bg-blue-50 text-blue-700"
                        : "border-slate-200 text-slate-500 hover:border-slate-300"
                    }`}
                  >
                    <span className="font-semibold mr-1">Q{q.number}</span>
                    <span className="line-clamp-1 inline">{q.text}</span>
                  </button>
                );
              })}
            </div>
          )}
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Section" required filled={fieldFilled(h, "section")}>
            <input
              className={inputCls}
              value={h.section}
              placeholder="e.g. Packaging"
              onChange={(e) => set({ section: e.target.value })}
            />
          </Field>

          <Field label="Hypothesis Category" required filled={fieldFilled(h, "category")}>
            <input
              className={inputCls}
              value={h.category}
              placeholder="e.g. Packaging structure"
              onChange={(e) => set({ category: e.target.value })}
            />
          </Field>
        </div>

        <Field label="Hypothesis" required filled={fieldFilled(h, "hypothesis")}>
          <AutoTextarea
            className={inputCls}
            value={h.hypothesis}
            placeholder="State the hypothesis. Use new lines for sub-points (1)… 2)…)."
            onChange={(v) => set({ hypothesis: v })}
          />
        </Field>

        <Field
          label="Observations / Reasons to believe"
          required
          filled={fieldFilled(h, "observations")}
        >
          <AutoTextarea
            className={inputCls}
            value={h.observations}
            placeholder="Why do we believe this? Evidence and reasoning."
            onChange={(v) => set({ observations: v })}
          />
        </Field>

        <Field
          label="To be validated with"
          required
          filled={fieldFilled(h, "sources")}
          hint="Select at least one source that will validate this hypothesis."
        >
          <div className="grid grid-cols-2 gap-2">
            {meta.sources.map((s) => {
              const on = !!h.sources[s.key];
              return (
                <button
                  key={s.key}
                  onClick={() =>
                    set({ sources: { [s.key]: !on } }, { immediate: true })
                  }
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
        </Field>

        <Field label="Comments" filled={fieldFilled(h, "comments")}>
          <AutoTextarea
            className={inputCls}
            value={h.comments}
            placeholder="Optional notes."
            onChange={(v) => set({ comments: v })}
          />
        </Field>
      </div>
    </div>
  );
}
