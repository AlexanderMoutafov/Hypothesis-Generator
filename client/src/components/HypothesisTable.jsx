import AutoTextarea from "./AutoTextarea.jsx";

const priorityClass = (p) => `pill priority-${(p || "").toLowerCase()}`;
const statusClass = (s) =>
  `pill status-${(s || "").toLowerCase().replace(/\s+/g, "-")}`;

export default function HypothesisTable({ rows, meta, onChange, onDelete }) {
  return (
    <div className="table-wrap">
      <table className="grid">
        <thead>
          <tr>
            <th className="col-num">#</th>
            <th className="col-priority">Priority</th>
            <th className="col-cq">Client Q</th>
            <th className="col-status">Status</th>
            <th className="col-section">Section</th>
            <th className="col-category">Hypothesis Category</th>
            <th className="col-hyp">Hypothesis</th>
            <th className="col-obs">Observations / Reason(s) to believe</th>
            <th className="col-sources" colSpan={meta.sources.length}>
              To be validated with
            </th>
            <th className="col-comments">Comments</th>
            <th className="col-actions"></th>
          </tr>
          <tr className="subhead">
            <th colSpan={8}></th>
            {meta.sources.map((s) => (
              <th key={s.key} className="source-head">
                <span>{s.label}</span>
              </th>
            ))}
            <th colSpan={2}></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td className="col-num">{row.number}</td>

              <td>
                <select
                  className={priorityClass(row.priority)}
                  value={row.priority}
                  onChange={(e) =>
                    onChange(row.id, { priority: e.target.value }, { immediate: true })
                  }
                >
                  {meta.priorities.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </td>

              <td>
                <input
                  className="cell-input"
                  value={row.clientQuestion}
                  onChange={(e) => onChange(row.id, { clientQuestion: e.target.value })}
                />
              </td>

              <td>
                <select
                  className={statusClass(row.status)}
                  value={row.status}
                  onChange={(e) =>
                    onChange(row.id, { status: e.target.value }, { immediate: true })
                  }
                >
                  {meta.statuses.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </td>

              <td>
                <AutoTextarea
                  value={row.section}
                  onChange={(v) => onChange(row.id, { section: v })}
                />
              </td>

              <td>
                <AutoTextarea
                  value={row.category}
                  onChange={(v) => onChange(row.id, { category: v })}
                />
              </td>

              <td>
                <AutoTextarea
                  className="long"
                  value={row.hypothesis}
                  onChange={(v) => onChange(row.id, { hypothesis: v })}
                />
              </td>

              <td>
                <AutoTextarea
                  className="long"
                  value={row.observations}
                  onChange={(v) => onChange(row.id, { observations: v })}
                />
              </td>

              {meta.sources.map((s) => (
                <td key={s.key} className="source-cell">
                  <input
                    type="checkbox"
                    checked={!!row.sources[s.key]}
                    onChange={(e) =>
                      onChange(
                        row.id,
                        { sources: { [s.key]: e.target.checked } },
                        { immediate: true }
                      )
                    }
                  />
                </td>
              ))}

              <td>
                <AutoTextarea
                  value={row.comments}
                  onChange={(v) => onChange(row.id, { comments: v })}
                />
              </td>

              <td className="col-actions">
                <button
                  className="btn-delete"
                  title="Delete hypothesis"
                  onClick={() => onDelete(row.id)}
                >
                  ✕
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
