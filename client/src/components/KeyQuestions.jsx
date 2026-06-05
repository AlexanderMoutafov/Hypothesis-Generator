import { useState } from "react";

// Full-width tab view: the project's key client questions + live tracker of
// which are addressed by a complete hypothesis.
export default function KeyQuestions({
  questions,
  meta,
  addressedIds,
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
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
      {/* Add form */}
      <form onSubmit={submit} className="px-6 py-5 border-b border-slate-100 bg-slate-50/60">
        <label className="text-xs font-semibold text-slate-500 mb-1.5 block">
          Add a key client question
        </label>
        <div className="flex gap-3">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="e.g. How should new cross-product capabilities be packaged?"
            className="flex-1 text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="text-sm border border-slate-200 rounded-lg px-3 py-2"
          >
            {meta.priorities.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
          <button
            type="submit"
            className="bg-slate-800 hover:bg-slate-900 text-white text-sm font-semibold px-4 py-2 rounded-lg whitespace-nowrap"
          >
            + Add
          </button>
        </div>
      </form>

      {questions.length === 0 ? (
        <p className="px-6 py-12 text-center text-sm text-slate-400">
          No key questions yet. Add the questions this project must answer above.
        </p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {questions.map((q) => {
            const addressed = addressedIds.has(q.id);
            return (
              <li key={q.id} className="flex items-start gap-4 px-6 py-4 group">
                <span
                  className={`mt-0.5 text-lg flex-shrink-0 ${
                    addressed ? "text-emerald-500" : "text-slate-300"
                  }`}
                  title={addressed ? "Addressed by a complete hypothesis" : "Not yet addressed"}
                >
                  {addressed ? "✓" : "○"}
                </span>

                <div className="flex-1 min-w-0">
                  <p className="text-[15px] text-slate-800 leading-snug">
                    <span className="font-semibold text-slate-400 mr-2">Q{q.number}</span>
                    {q.text}
                  </p>
                  <span
                    className={`inline-block mt-2 text-[11px] font-medium px-2 py-0.5 rounded-full ${
                      addressed
                        ? "text-emerald-700 bg-emerald-50"
                        : "text-amber-700 bg-amber-50"
                    }`}
                  >
                    {addressed ? "Addressed" : "Open"}
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <select
                    value={q.priority}
                    onChange={(e) => onUpdate(q.id, { priority: e.target.value })}
                    className="text-xs border border-slate-200 rounded-lg px-2 py-1 text-slate-500"
                  >
                    {meta.priorities.map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                  <button
                    onClick={() => onDelete(q.id)}
                    className="text-slate-300 hover:text-rose-500 text-sm opacity-0 group-hover:opacity-100 transition px-1"
                    title="Delete question"
                  >
                    ✕
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
