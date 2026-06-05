const PRIORITY_STYLES = {
  High: "text-rose-700 bg-rose-50 ring-rose-200",
  Medium: "text-amber-700 bg-amber-50 ring-amber-200",
  Low: "text-emerald-700 bg-emerald-50 ring-emerald-200",
};

const STATUS_STYLES = {
  "Not started": "text-slate-600 bg-slate-100 ring-slate-200",
  "In progress": "text-blue-700 bg-blue-50 ring-blue-200",
  Validated: "text-emerald-700 bg-emerald-50 ring-emerald-200",
  Rejected: "text-rose-700 bg-rose-50 ring-rose-200",
  "On hold": "text-violet-700 bg-violet-50 ring-violet-200",
};

const base =
  "inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ring-1 ring-inset";

export function PriorityBadge({ value }) {
  if (!value) return <span className="text-[11px] text-slate-400 italic">No priority</span>;
  return <span className={`${base} ${PRIORITY_STYLES[value] || ""}`}>{value}</span>;
}

export function StatusBadge({ value }) {
  if (!value) return <span className="text-[11px] text-slate-400 italic">No status</span>;
  return <span className={`${base} ${STATUS_STYLES[value] || ""}`}>{value}</span>;
}

// Completeness pill used on list rows and the detail header.
export function CompleteBadge({ done, total }) {
  const complete = done === total;
  return (
    <span
      className={`${base} ${
        complete
          ? "text-emerald-700 bg-emerald-50 ring-emerald-200"
          : "text-amber-700 bg-amber-50 ring-amber-200"
      }`}
    >
      {complete ? "✓ Complete" : `${done}/${total} done`}
    </span>
  );
}
