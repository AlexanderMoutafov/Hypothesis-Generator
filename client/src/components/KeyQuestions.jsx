import { useState } from "react";

// Compact left column: the project's key questions, a live addressed tracker,
// and click-to-filter so you can cross-compare against the hypotheses.
export default function KeyQuestions({
  questions,
  meta,
  addressedIds,
  linkCounts,
  focusedId,
  onFocus,
  onAdd,
  onUpdate,
  onDelete,
}) {
  const [text, setText] = useState("");
  const [priority, setPriority] = useState("High");

  function submit(e) {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    onAdd({ text: t, priority });
    setText("");
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 flex flex-col max-h-[calc(100vh-150px)]">
      <div className="px-4 py-3 border-b border-slate-100">
        <h2 className="font-semibold text-sm">
          Key questions
          <span className="text-xs font-normal text-slate-400 ml-2">
            {addressedIds.size}/{questions.length} addressed
          </span>
        </h2>
      </div>

      <form onSubmit={submit} className="px-3 py-3 border-b border-slate-100 bg-slate-50/60">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a key client question…"
          rows={2}
          className="w-full text-sm border border-slate-200 rounded-lg px-2.5 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
        <div className="flex items-center gap-2 mt-2">
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="text-xs border border-slate-200 rounded-lg px-2 py-1.5"
          >
            {meta.priorities.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
          <button
            type="submit"
            className="ml-auto bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold px-3 py-1.5 rounded-lg"
          >
            + Add
          </button>
        </div>
      </form>

      <div className="overflow-y-auto thin-scroll flex-1">
        {questions.length === 0 ? (
          <p className="text-xs text-slate-400 px-4 py-8 text-center">
            No questions yet. Add the ones this project must answer.
          </p>
        ) : (
          <ul className="p-2 space-y-1.5">
            {questions.map((q) => {
              const addressed = addressedIds.has(q.id);
              const focused = focusedId === q.id;
              const count = linkCounts[q.id] || 0;
              return (
                <li key={q.id}>
                  <div
                    onClick={() => onFocus(focused ? null : q.id)}
                    className={`group rounded-xl border px-3 py-2.5 cursor-pointer transition ${
                      focused
                        ? "border-blue-400 bg-blue-50 ring-1 ring-blue-300"
                        : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <span
                        className={`mt-0.5 text-sm flex-shrink-0 ${
                          addressed ? "text-emerald-500" : "text-slate-300"
                        }`}
                        title={addressed ? "Addressed by a complete hypothesis" : "Not yet addressed"}
                      >
                        {addressed ? "✓" : "○"}
                      </span>
                      <p className="text-[13px] leading-snug text-slate-700 line-clamp-3">
                        <span className="font-semibold text-slate-400 mr-1">Q{q.number}</span>
                        {q.text}
                      </p>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDelete(q.id);
                        }}
                        className="ml-auto text-slate-300 hover:text-rose-500 text-xs opacity-0 group-hover:opacity-100 transition flex-shrink-0"
                        title="Delete question"
                      >
                        ✕
                      </button>
                    </div>
                    <div className="flex items-center gap-2 mt-2 pl-6">
                      <span
                        className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                          addressed ? "text-emerald-700 bg-emerald-100" : "text-amber-700 bg-amber-100"
                        }`}
                      >
                        {addressed ? "Addressed" : "Open"}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {count} {count === 1 ? "hypothesis" : "hypotheses"}
                      </span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
