import { useEffect, useMemo, useRef, useState } from "react";
import { api } from "./api.js";
import { gateStatus } from "./lib/completeness.js";
import GateBar from "./components/GateBar.jsx";
import KeyQuestions from "./components/KeyQuestions.jsx";
import HypothesisList from "./components/HypothesisList.jsx";
import HypothesisDrawer from "./components/HypothesisDrawer.jsx";
import UploadTemplateModal from "./components/UploadTemplateModal.jsx";

export default function App() {
  const [meta, setMeta] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [hypotheses, setHypotheses] = useState([]);
  const [focusedQuestionId, setFocusedQuestionId] = useState(null); // click-to-filter
  const [selectedId, setSelectedId] = useState(null); // drawer open when set
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(0);
  const [proceeded, setProceeded] = useState(false);
  const [showUpload, setShowUpload] = useState(false);

  const timers = useRef(new Map());

  useEffect(() => {
    Promise.all([api.getMeta(), api.questions.list(), api.hypotheses.list()])
      .then(([m, q, h]) => {
        setMeta(m);
        setQuestions(q);
        setHypotheses(h);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const gate = useMemo(() => gateStatus(questions, hypotheses), [questions, hypotheses]);

  // How many hypotheses link to each question (for the cross-compare counts).
  const linkCounts = useMemo(() => {
    const m = {};
    hypotheses.forEach((h) =>
      (h.clientQuestionIds || []).forEach((q) => (m[q] = (m[q] || 0) + 1))
    );
    return m;
  }, [hypotheses]);

  // Close the drawer with Escape.
  useEffect(() => {
    if (!selectedId) return;
    const onKey = (e) => e.key === "Escape" && setSelectedId(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId]);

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
      if (immediate) return persist(resource, id, patch, setRows);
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
      setHypotheses((rs) => rs.filter((r) => r.id !== id));
      setSelectedId(null);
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
      if (focusedQuestionId === id) setFocusedQuestionId(null);
      setQuestions((rs) => rs.filter((r) => r.id !== id));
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

  if (loading) return <div className="p-10 text-center text-slate-400">Loading…</div>;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">
      <header className="sticky top-0 z-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 pt-3.5 pb-3 flex items-center gap-4">
          <h1 className="text-lg font-bold tracking-tight">Hypothesis Tracker</h1>
          <button
            onClick={() => setShowUpload(true)}
            className="text-sm font-semibold px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5"
            title="Auto-generate questions & hypotheses from a slide"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            Upload template
          </button>
          <p className="text-xs text-slate-400 hidden sm:block">
            Standardized project format
          </p>
          <div className="ml-auto">
            <GateBar gate={gate} />
          </div>
          <span className="text-xs text-slate-400 hidden md:block">
            {saving > 0 ? "Saving…" : "Saved"}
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

      <main className="max-w-7xl mx-auto px-6 py-6">
        {error && (
          <div
            className="mb-4 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 px-4 py-2 text-sm cursor-pointer"
            onClick={() => setError(null)}
          >
            {error} <span className="opacity-60 text-xs">(dismiss)</span>
          </div>
        )}

        <div className="flex gap-5 items-start">
          <div className="w-[320px] flex-shrink-0">
            <KeyQuestions
              questions={questions}
              meta={meta}
              addressedIds={gate.addressedIds}
              linkCounts={linkCounts}
              focusedId={focusedQuestionId}
              onFocus={setFocusedQuestionId}
              onAdd={addQuestion}
              onUpdate={updateQuestion}
              onDelete={deleteQuestion}
            />
          </div>
          <div className="flex-1 min-w-0">
            <HypothesisList
              hypotheses={hypotheses}
              questions={questions}
              focusedQuestionId={focusedQuestionId}
              onClearFocus={() => setFocusedQuestionId(null)}
              onSelect={setSelectedId}
              onAdd={addHypothesis}
            />
          </div>
        </div>
      </main>

      {selected && (
        <HypothesisDrawer
          hypothesis={selected}
          questions={questions}
          meta={meta}
          onChange={updateHypothesis}
          onDelete={deleteHypothesis}
          onClose={() => setSelectedId(null)}
        />
      )}

      {showUpload && <UploadTemplateModal onClose={() => setShowUpload(false)} />}

      {proceeded && (
        <div
          className="fixed inset-0 bg-slate-900/40 grid place-items-center z-50 p-4 animate-fadein"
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
