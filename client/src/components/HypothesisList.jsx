import { useMemo, useState } from "react";
import { PriorityBadge, StatusBadge, CompleteBadge } from "./badges.jsx";
import { completedCount, REQUIRED_KEYS } from "../lib/completeness.js";

export default function HypothesisList({
  hypotheses,
  selectedId,
  onSelect,
  onAdd,
}) {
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

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col max-h-[calc(100vh-180px)]">
      <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-2">
        <h2 className="font-semibold text-sm">Hypotheses</h2>
        <span className="text-xs text-slate-400">{hypotheses.length}</span>
        <button
          onClick={onAdd}
          className="ml-auto bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg"
        >
          + Add
        </button>
      </div>

      <div className="px-3 py-2 border-b border-slate-100">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search hypotheses…"
          className="w-full text-sm border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
      </div>

      <div className="overflow-y-auto thin-scroll flex-1 divide-y divide-slate-100">
        {hypotheses.length === 0 && (
          <div className="px-4 py-8 text-center text-sm text-slate-400">
            No hypotheses yet.
            <br />
            <button onClick={onAdd} className="text-blue-600 font-medium mt-1">
              Add your first one
            </button>
          </div>
        )}
        {filtered.map((h) => {
          const done = completedCount(h);
          const selected = h.id === selectedId;
          const priorityBorder =
            { High: "border-l-rose-500", Medium: "border-l-amber-400", Low: "border-l-emerald-500" }[
              h.priority
            ] || "border-l-slate-200";
          return (
            <button
              key={h.id}
              onClick={() => onSelect(h.id)}
              className={`w-full text-left px-4 py-3 border-l-4 ${priorityBorder} transition ${
                selected ? "bg-blue-50" : "hover:bg-slate-50"
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs text-slate-400 font-medium">#{h.number}</span>
                <CompleteBadge done={done} total={REQUIRED_KEYS.length} />
              </div>
              <p className="text-sm font-medium leading-snug text-slate-800 line-clamp-2">
                {h.hypothesis || <span className="italic text-slate-400">Untitled hypothesis</span>}
              </p>
              <p className="text-xs text-slate-400 mt-0.5 truncate">
                {[h.section, h.category].filter(Boolean).join(" · ") || "No section / category"}
              </p>
              <div className="flex gap-1.5 mt-2">
                <PriorityBadge value={h.priority} />
                <StatusBadge value={h.status} />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
