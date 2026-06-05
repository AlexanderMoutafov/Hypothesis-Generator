import { useMemo, useState } from "react";
import { PriorityBadge, StatusBadge } from "./badges.jsx";
import ProgressRing from "./ProgressRing.jsx";
import { completedCount, REQUIRED_KEYS } from "../lib/completeness.js";

export default function HypothesisList({
  hypotheses,
  questions,
  focusedQuestionId,
  onClearFocus,
  onSelect,
  onAdd,
}) {
  const [query, setQuery] = useState("");

  const questionsById = useMemo(() => {
    const m = {};
    questions.forEach((q) => (m[q.id] = q));
    return m;
  }, [questions]);

  const focusedQuestion = focusedQuestionId ? questionsById[focusedQuestionId] : null;

  const filtered = useMemo(() => {
    let rows = hypotheses;
    if (focusedQuestionId) {
      rows = rows.filter((h) => (h.clientQuestionIds || []).includes(focusedQuestionId));
    }
    const q = query.trim().toLowerCase();
    if (q) {
      rows = rows.filter((h) =>
        [h.hypothesis, h.observations, h.section, h.category, h.comments]
          .join(" ")
          .toLowerCase()
          .includes(q)
      );
    }
    return rows;
  }, [hypotheses, query, focusedQuestionId]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 flex flex-col max-h-[calc(100vh-150px)]">
      <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-100">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search hypotheses…"
          className="flex-1 max-w-xs text-sm border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
        <span className="text-sm text-slate-400 ml-auto">{filtered.length}</span>
        <button
          onClick={onAdd}
          className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-lg"
        >
          + Add hypothesis
        </button>
      </div>

      {focusedQuestion && (
        <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 border-b border-blue-100 text-sm text-blue-800">
          <span className="truncate">
            Showing hypotheses for{" "}
            <strong className="font-semibold">Q{focusedQuestion.number}</strong> — {focusedQuestion.text}
          </span>
          <button onClick={onClearFocus} className="ml-auto text-blue-600 hover:underline font-medium whitespace-nowrap">
            Clear ✕
          </button>
        </div>
      )}

      <div className="overflow-y-auto thin-scroll flex-1">
        {hypotheses.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="text-lg font-medium text-slate-700 mb-1">No hypotheses yet</p>
            <p className="text-sm text-slate-400 mb-5">
              Add your first hypothesis to start filling in the standardized format.
            </p>
            <button
              onClick={onAdd}
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 rounded-lg"
            >
              + Add hypothesis
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm text-slate-400">
            {focusedQuestion
              ? `No hypotheses address Q${focusedQuestion.number} yet.`
              : "No hypotheses match your search."}
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {filtered.map((h) => {
              const done = completedCount(h);
              const linked = h.clientQuestionIds || [];
              return (
                <li key={h.id}>
                  <button
                    onClick={() => onSelect(h.id)}
                    className="w-full flex items-center gap-4 px-4 py-3.5 text-left hover:bg-slate-50 transition group"
                  >
                    <ProgressRing done={done} total={REQUIRED_KEYS.length} />

                    <div className="flex-1 min-w-0">
                      <p className="text-[15px] font-medium text-slate-800 leading-snug line-clamp-2">
                        {h.hypothesis || <span className="italic text-slate-400">Untitled hypothesis</span>}
                      </p>
                      <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                        <span className="text-xs text-slate-300">#{h.number}</span>
                        {(h.section || h.category) && (
                          <span className="text-xs text-slate-400">
                            {[h.section, h.category].filter(Boolean).join(" · ")}
                          </span>
                        )}
                        {linked.map((qid) => {
                          const q = questionsById[qid];
                          if (!q) return null;
                          const hot = qid === focusedQuestionId;
                          return (
                            <span
                              key={qid}
                              className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                                hot ? "bg-blue-200 text-blue-800" : "bg-slate-100 text-slate-500"
                              }`}
                            >
                              Q{q.number}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <PriorityBadge value={h.priority} />
                      <StatusBadge value={h.status} />
                      <span className="text-slate-300 group-hover:text-slate-400 ml-1">›</span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
