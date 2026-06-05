// JSON-file-backed store for the two POC resources: client questions and
// hypotheses. Good enough for a POC; swap for a real DB later.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { SOURCE_KEYS } from "./constants.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, "..", "data");

const FILES = {
  hypotheses: join(DATA_DIR, "hypotheses.json"),
  questions: join(DATA_DIR, "questions.json"),
};

async function loadCollection(name) {
  const file = FILES[name];
  if (!existsSync(file)) {
    await mkdir(DATA_DIR, { recursive: true });
    await writeFile(file, "[]");
  }
  return JSON.parse(await readFile(file, "utf8"));
}

async function saveCollection(name, rows) {
  await writeFile(FILES[name], JSON.stringify(rows, null, 2));
}

function nextNumber(rows) {
  return rows.reduce((max, r) => Math.max(max, r.number || 0), 0) + 1;
}

function makeId(prefix) {
  return `${prefix}${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
}

function emptySources() {
  return Object.fromEntries(SOURCE_KEYS.map((k) => [k, false]));
}

// ---------- Hypotheses ----------

// Fields start empty so each component is a deliberate, required choice.
function normalizeHypothesis(input = {}) {
  return {
    priority: input.priority ?? "",
    status: input.status ?? "",
    clientQuestionIds: Array.isArray(input.clientQuestionIds)
      ? input.clientQuestionIds
      : [],
    section: input.section ?? "",
    category: input.category ?? "",
    hypothesis: input.hypothesis ?? "",
    observations: input.observations ?? "",
    sources: { ...emptySources(), ...(input.sources || {}) },
    comments: input.comments ?? "",
  };
}

export async function getHypotheses() {
  return loadCollection("hypotheses");
}

export async function createHypothesis(input) {
  const rows = await loadCollection("hypotheses");
  const row = {
    id: makeId("h"),
    number: nextNumber(rows),
    ...normalizeHypothesis(input),
  };
  rows.push(row);
  await saveCollection("hypotheses", rows);
  return row;
}

export async function updateHypothesis(id, patch) {
  const rows = await loadCollection("hypotheses");
  const idx = rows.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  const current = rows[idx];
  const merged = {
    ...current,
    ...patch,
    sources: { ...current.sources, ...(patch.sources || {}) },
    id: current.id,
    number: current.number,
  };
  rows[idx] = merged;
  await saveCollection("hypotheses", rows);
  return merged;
}

export async function removeHypothesis(id) {
  const rows = await loadCollection("hypotheses");
  const next = rows.filter((r) => r.id !== id);
  if (next.length === rows.length) return false;
  await saveCollection("hypotheses", next);
  return true;
}

// ---------- Client questions ----------

function normalizeQuestion(input = {}) {
  return {
    priority: input.priority ?? "Medium",
    text: input.text ?? "",
  };
}

export async function getQuestions() {
  return loadCollection("questions");
}

export async function createQuestion(input) {
  const rows = await loadCollection("questions");
  const row = {
    id: makeId("q"),
    number: nextNumber(rows),
    ...normalizeQuestion(input),
  };
  rows.push(row);
  await saveCollection("questions", rows);
  return row;
}

export async function updateQuestion(id, patch) {
  const rows = await loadCollection("questions");
  const idx = rows.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  const merged = { ...rows[idx], ...patch, id: rows[idx].id, number: rows[idx].number };
  rows[idx] = merged;
  await saveCollection("questions", rows);
  return merged;
}

export async function removeQuestion(id) {
  const rows = await loadCollection("questions");
  const next = rows.filter((r) => r.id !== id);
  if (next.length === rows.length) return false;
  await saveCollection("questions", next);
  // Unlink this question from any hypotheses that referenced it.
  const hyps = await loadCollection("hypotheses");
  let changed = false;
  for (const h of hyps) {
    if (h.clientQuestionIds?.includes(id)) {
      h.clientQuestionIds = h.clientQuestionIds.filter((q) => q !== id);
      changed = true;
    }
  }
  if (changed) await saveCollection("hypotheses", hyps);
  return true;
}
