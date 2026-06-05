import { useMemo, useState } from "react";
import { PriorityBadge, StatusBadge } from "./badges.jsx";
import ProgressRing from "./ProgressRing.jsx";
import { completedCount, REQUIRED_KEYS } from "../lib/completeness.js";

export default function HypothesisList({ hypotheses, onSelect, onAdd }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return hypotheses;
    return hypotheses.filter((h) =>
      [h.hypothesis, h.observations, h.section, h.category, h.comments]
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [hypotheses, query]);

  if (hypotheses.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center">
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
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
      <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search hypotheses…"
          className="flex-1 max-w-sm text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
        <span className="text-sm text-slate-400 ml-auto">
          {filtered.length} of {hypotheses.length}
        </span>
        <button
          onClick={onAdd}
          className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-lg"
        >
          + Add hypothesis
        </button>
      </div>

      <ul className="divide-y divide-slate-100">
        {filtered.map((h) => {
          const done = completedCount(h);
          return (
            <li key={h.id}>
              <button
                onClick={() => onSelect(h.id)}
                className="w-full flex items-center gap-4 px-5 py-4 text-left hover:bg-slate-50 transition group"
              >
                <ProgressRing done={done} total={REQUIRED_KEYS.length} />

                <div className="flex-1 min-w-0">
                  <p className="text-[15px] font-medium text-slate-800 leading-snug line-clamp-2">
                    {h.hypothesis || (
                      <span className="italic text-slate-400">Untitled hypothesis</span>
                    )}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    <span className="text-slate-300">#{h.number}</span>
                    {(h.section || h.category) && " · "}
                    {[h.section, h.category].filter(Boolean).join(" · ")}
                  </p>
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
    </div>
  );
}
