import { useEffect, useMemo, useRef, useState } from "react";
import { api } from "./api.js";
import HypothesisTable from "./components/HypothesisTable.jsx";

export default function App() {
  const [meta, setMeta] = useState(null);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(0); // count of in-flight saves
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Per-row debounce timers so rapid typing collapses into one save.
  const timers = useRef(new Map());

  useEffect(() => {
    Promise.all([api.getMeta(), api.list()])
      .then(([m, list]) => {
        setMeta(m);
        setRows(list);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  async function persist(id, patch) {
    setSaving((n) => n + 1);
    try {
      const saved = await api.update(id, patch);
      // Reconcile with the server's canonical version.
      setRows((rs) => rs.map((r) => (r.id === id ? saved : r)));
    } catch (e) {
      setError(`Save failed: ${e.message}`);
    } finally {
      setSaving((n) => n - 1);
    }
  }

  // Optimistically update local state, then debounce a save to the server.
  function updateRow(id, patch, { immediate = false } = {}) {
    setRows((rs) =>
      rs.map((r) =>
        r.id === id
          ? { ...r, ...patch, sources: { ...r.sources, ...(patch.sources || {}) } }
          : r
      )
    );
    const existing = timers.current.get(id);
    if (existing) clearTimeout(existing);
    if (immediate) {
      persist(id, patch);
      return;
    }
    timers.current.set(
      id,
      setTimeout(() => {
        timers.current.delete(id);
        persist(id, patch);
      }, 600)
    );
  }

  async function addRow() {
    try {
      const created = await api.create({ status: "Not started", priority: "Medium" });
      setRows((rs) => [...rs, created]);
    } catch (e) {
      setError(`Could not add row: ${e.message}`);
    }
  }

  async function deleteRow(id) {
    if (!confirm("Delete this hypothesis?")) return;
    try {
      await api.remove(id);
      setRows((rs) => rs.filter((r) => r.id !== id));
    } catch (e) {
      setError(`Could not delete: ${e.message}`);
    }
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (statusFilter !== "All" && r.status !== statusFilter) return false;
      if (!q) return true;
      return [r.hypothesis, r.observations, r.section, r.category, r.comments, r.clientQuestion]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [rows, query, statusFilter]);

  if (loading) return <div className="state">Loading…</div>;

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <h1>Hypothesis Tracker</h1>
          <p className="subtitle">Proof of concept · {rows.length} hypotheses</p>
        </div>
        <div className="save-indicator">{saving > 0 ? "Saving…" : "All changes saved"}</div>
      </header>

      {error && (
        <div className="error-banner" onClick={() => setError(null)}>
          {error} <span className="dismiss">(dismiss)</span>
        </div>
      )}

      <div className="toolbar">
        <input
          className="search"
          placeholder="Search hypotheses…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="All">All statuses</option>
          {meta.statuses.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <button className="btn-primary" onClick={addRow}>
          + Add hypothesis
        </button>
      </div>

      {rows.length === 0 ? (
        <div className="empty-state">
          <h2>No hypotheses yet</h2>
          <p>Start tracking by adding your first hypothesis.</p>
          <button className="btn-primary" onClick={addRow}>
            + Add your first hypothesis
          </button>
        </div>
      ) : (
        <>
          <HypothesisTable
            rows={filtered}
            meta={meta}
            onChange={updateRow}
            onDelete={deleteRow}
          />
          {filtered.length === 0 && (
            <div className="state">No hypotheses match your filters.</div>
          )}
        </>
      )}
    </div>
  );
}
