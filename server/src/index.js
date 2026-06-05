import express from "express";
import cors from "cors";
import * as store from "./store.js";
import { PRIORITIES, STATUSES, SOURCE_KEYS, SOURCE_LABELS } from "./constants.js";

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Expose the allowed dropdown / toggle definitions to the client.
app.get("/api/meta", (_req, res) => {
  res.json({
    priorities: PRIORITIES,
    statuses: STATUSES,
    sources: SOURCE_KEYS.map((key) => ({ key, label: SOURCE_LABELS[key] })),
  });
});

// ---------- Hypotheses ----------
app.get("/api/hypotheses", async (_req, res) => {
  res.json(await store.getHypotheses());
});

app.post("/api/hypotheses", async (req, res) => {
  res.status(201).json(await store.createHypothesis(req.body));
});

app.put("/api/hypotheses/:id", async (req, res) => {
  const updated = await store.updateHypothesis(req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: "Not found" });
  res.json(updated);
});

app.delete("/api/hypotheses/:id", async (req, res) => {
  const ok = await store.removeHypothesis(req.params.id);
  if (!ok) return res.status(404).json({ error: "Not found" });
  res.status(204).end();
});

// ---------- Client questions ----------
app.get("/api/questions", async (_req, res) => {
  res.json(await store.getQuestions());
});

app.post("/api/questions", async (req, res) => {
  res.status(201).json(await store.createQuestion(req.body));
});

app.put("/api/questions/:id", async (req, res) => {
  const updated = await store.updateQuestion(req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: "Not found" });
  res.json(updated);
});

app.delete("/api/questions/:id", async (req, res) => {
  const ok = await store.removeQuestion(req.params.id);
  if (!ok) return res.status(404).json({ error: "Not found" });
  res.status(204).end();
});

app.listen(PORT, () => {
  console.log(`Hypothesis tracker API listening on http://localhost:${PORT}`);
});
