import { useState } from "react";

// The project's key client questions + a live tracker of which are addressed.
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
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col max-h-[calc(100vh-180px)]">
      <div className="px-4 py-3 border-b border-slate-100">
        <h2 className="font-semibold text-sm flex items-center gap-2">
          Key client questions
          <span className="text-xs font-normal text-slate-400">
            {addressedIds.size}/{questions.length} addressed
          </span>
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Each must be addressed by a complete hypothesis.
        </p>
      </div>

      <div className="overflow-y-auto thin-scroll flex-1 divide-y divide-slate-100">
        {questions.length === 0 && (
          <p className="text-xs text-slate-400 px-4 py-6 text-center">
            No questions yet. Add the project's key questions below.
          </p>
        )}
        {questions.map((q) => {
          const addressed = addressedIds.has(q.id);
          return (
            <div key={q.id} className="px-4 py-3 group">
              <div className="flex items-start gap-2">
                <span
                  className={`mt-0.5 text-xs font-bold w-5 flex-shrink-0 ${
                    addressed ? "text-emerald-600" : "text-slate-300"
                  }`}
                  title={addressed ? "Addressed" : "Not yet addressed"}
                >
                  {addressed ? "✓" : "○"}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm leading-snug text-slate-700">
                    <span className="font-semibold text-slate-400 mr-1">
                      Q{q.number}
                    </span>
                    {q.text}
                  </p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <select
                      value={q.priority}
                      onChange={(e) => onUpdate(q.id, { priority: e.target.value })}
                      className="text-[11px] border border-slate-200 rounded px-1.5 py-0.5 text-slate-500"
                    >
                      {meta.priorities.map((p) => (
                        <option key={p}>{p}</option>
                      ))}
                    </select>
                    <span
                      className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                        addressed
                          ? "text-emerald-700 bg-emerald-50"
                          : "text-amber-700 bg-amber-50"
                      }`}
                    >
                      {addressed ? "Addressed" : "Open"}
                    </span>
                    <button
                      onClick={() => onDelete(q.id)}
                      className="ml-auto text-slate-300 hover:text-rose-500 text-xs opacity-0 group-hover:opacity-100 transition"
                      title="Delete question"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <form onSubmit={submit} className="p-3 border-t border-slate-100 bg-slate-50 rounded-b-xl">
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
            + Add question
          </button>
        </div>
      </form>
    </div>
  );
}
