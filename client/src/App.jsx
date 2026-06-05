import { useEffect, useMemo, useRef, useState } from "react";
import { api } from "./api.js";
import { gateStatus } from "./lib/completeness.js";
import GateBanner from "./components/GateBanner.jsx";
import KeyQuestions from "./components/KeyQuestions.jsx";
import HypothesisList from "./components/HypothesisList.jsx";
import HypothesisDetail from "./components/HypothesisDetail.jsx";

export default function App() {
  const [meta, setMeta] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [hypotheses, setHypotheses] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(0);
  const [proceeded, setProceeded] = useState(false);

  const timers = useRef(new Map());

  useEffect(() => {
    Promise.all([api.getMeta(), api.questions.list(), api.hypotheses.list()])
      .then(([m, q, h]) => {
        setMeta(m);
        setQuestions(q);
        setHypotheses(h);
        if (h.length) setSelectedId(h[0].id);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const gate = useMemo(
    () => gateStatus(questions, hypotheses),
    [questions, hypotheses]
  );

  // ---- generic optimistic update + debounced persist ----
  async function persist(resource, id, patch, setRows) {
    setSaving((n) => n + 1);
    try {
      const saved = await resource.update(id, patch);
      setRows((rs) => rs.map((r) => (r.id === id ? saved : r)));
    } catch (e) {
      setError(`Save failed: ${e.message}`);
    } finally {
      setSaving((n) => n - 1);
    }
  }

  function makeUpdater(resource, setRows, mergeSources) {
    return (id, patch, { immediate = false } = {}) => {
      setRows((rs) =>
        rs.map((r) =>
          r.id === id
            ? mergeSources
              ? { ...r, ...patch, sources: { ...r.sources, ...(patch.sources || {}) } }
              : { ...r, ...patch }
            : r
        )
      );
      const key = `${resource === api.questions ? "q" : "h"}:${id}`;
      const existing = timers.current.get(key);
      if (existing) clearTimeout(existing);
      if (immediate) {
        persist(resource, id, patch, setRows);
        return;
      }
      timers.current.set(
        key,
        setTimeout(() => {
          timers.current.delete(key);
          persist(resource, id, patch, setRows);
        }, 600)
      );
    };
  }

  const updateHypothesis = makeUpdater(api.hypotheses, setHypotheses, true);
  const updateQuestion = makeUpdater(api.questions, setQuestions, false);

  async function addHypothesis() {
    try {
      const created = await api.hypotheses.create({});
      setHypotheses((rs) => [...rs, created]);
      setSelectedId(created.id);
    } catch (e) {
      setError(`Could not add hypothesis: ${e.message}`);
    }
  }

  async function deleteHypothesis(id) {
    if (!confirm("Delete this hypothesis?")) return;
    try {
      await api.hypotheses.remove(id);
      setHypotheses((rs) => {
        const next = rs.filter((r) => r.id !== id);
        if (selectedId === id) setSelectedId(next[0]?.id ?? null);
        return next;
      });
    } catch (e) {
      setError(`Could not delete: ${e.message}`);
    }
  }

  async function addQuestion(body) {
    try {
      const created = await api.questions.create(body);
      setQuestions((rs) => [...rs, created]);
    } catch (e) {
      setError(`Could not add question: ${e.message}`);
    }
  }

  async function deleteQuestion(id) {
    if (!confirm("Delete this key question? It will be unlinked from any hypotheses.")) return;
    try {
      await api.questions.remove(id);
      setQuestions((rs) => rs.filter((r) => r.id !== id));
      // Reflect the unlink the server performs.
      setHypotheses((rs) =>
        rs.map((h) => ({
          ...h,
          clientQuestionIds: (h.clientQuestionIds || []).filter((q) => q !== id),
        }))
      );
    } catch (e) {
      setError(`Could not delete question: ${e.message}`);
    }
  }

  const selected = hypotheses.find((h) => h.id === selectedId) || null;

  if (loading)
    return <div className="p-10 text-center text-slate-400">Loading…</div>;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-white border-b border-slate-200">
        <div className="max-w-[1600px] mx-auto px-6 py-3 flex items-center gap-4">
          <div>
            <h1 className="text-xl font-bold tracking-tight">Hypothesis Tracker</h1>
            <p className="text-xs text-slate-400">
              Standardized project format · all components required
            </p>
          </div>
          <span className="ml-auto text-xs text-slate-400">
            {saving > 0 ? "Saving…" : "All changes saved"}
          </span>
          <button
            disabled={!gate.canProceed}
            onClick={() => setProceeded(true)}
            className={`text-sm font-semibold px-4 py-2 rounded-lg transition ${
              gate.canProceed
                ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                : "bg-slate-100 text-slate-400 cursor-not-allowed"
            }`}
            title={
              gate.canProceed
                ? "All key questions addressed"
                : "Address every key question with a complete hypothesis first"
            }
          >
            Move forward →
          </button>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-6 py-4 space-y-4">
        <GateBanner gate={gate} />

        {error && (
          <div
            className="rounded-lg bg-rose-50 border border-rose-200 text-rose-700 px-4 py-2 text-sm cursor-pointer"
            onClick={() => setError(null)}
          >
            {error} <span className="opacity-60 text-xs">(dismiss)</span>
          </div>
        )}

        <div className="flex gap-4 items-start">
          <div className="w-[300px] flex-shrink-0">
            <KeyQuestions
              questions={questions}
              meta={meta}
              addressedIds={gate.addressedIds}
              onAdd={addQuestion}
              onUpdate={updateQuestion}
              onDelete={deleteQuestion}
            />
          </div>

          <div className="w-[360px] flex-shrink-0">
            <HypothesisList
              hypotheses={hypotheses}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onAdd={addHypothesis}
            />
          </div>

          <div className="flex-1 min-w-0">
            <HypothesisDetail
              hypothesis={selected}
              questions={questions}
              meta={meta}
              onChange={updateHypothesis}
              onDelete={deleteHypothesis}
            />
          </div>
        </div>
      </main>

      {/* Move-forward confirmation */}
      {proceeded && (
        <div
          className="fixed inset-0 bg-slate-900/40 grid place-items-center z-30 p-4"
          onClick={() => setProceeded(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-4xl mb-3">✅</div>
            <h2 className="text-xl font-bold mb-2">Cleared to move forward</h2>
            <p className="text-slate-500 text-sm mb-6">
              All {gate.total} key client questions are addressed by complete
              hypotheses. This project meets the standardized format requirements.
            </p>
            <button
              onClick={() => setProceeded(false)}
              className="bg-slate-800 hover:bg-slate-900 text-white font-semibold px-5 py-2 rounded-lg"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
