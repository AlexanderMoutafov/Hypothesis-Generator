// Tiny JSON-file-backed store. Good enough for a POC; swap for a real DB later.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { SOURCE_KEYS } from "./constants.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, "..", "data");
const DATA_FILE = join(DATA_DIR, "hypotheses.json");
const SEED_FILE = join(DATA_DIR, "seed.json");

async function load() {
  if (!existsSync(DATA_FILE)) {
    // First run: initialise the working file from the seed.
    const seed = await readFile(SEED_FILE, "utf8");
    await mkdir(DATA_DIR, { recursive: true });
    await writeFile(DATA_FILE, seed);
  }
  return JSON.parse(await readFile(DATA_FILE, "utf8"));
}

async function save(rows) {
  await writeFile(DATA_FILE, JSON.stringify(rows, null, 2));
}

function emptySources() {
  return Object.fromEntries(SOURCE_KEYS.map((k) => [k, false]));
}

// Build a clean record, ignoring client-supplied id/number.
function normalize(input = {}) {
  const sources = { ...emptySources(), ...(input.sources || {}) };
  return {
    priority: input.priority ?? "Medium",
    clientQuestion: input.clientQuestion ?? "",
    status: input.status ?? "Not started",
    section: input.section ?? "",
    category: input.category ?? "",
    hypothesis: input.hypothesis ?? "",
    observations: input.observations ?? "",
    sources,
    comments: input.comments ?? "",
  };
}

export async function getAll() {
  return load();
}

export async function create(input) {
  const rows = await load();
  const nextNumber =
    rows.reduce((max, r) => Math.max(max, r.number || 0), 0) + 1;
  const row = {
    id: `h${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`,
    number: nextNumber,
    ...normalize(input),
  };
  rows.push(row);
  await save(rows);
  return row;
}

export async function update(id, patch) {
  const rows = await load();
  const idx = rows.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  const current = rows[idx];
  // Allow partial updates; merge sources separately so a partial toggle works.
  const merged = {
    ...current,
    ...patch,
    sources: { ...current.sources, ...(patch.sources || {}) },
    id: current.id,
    number: current.number,
  };
  rows[idx] = merged;
  await save(rows);
  return merged;
}

export async function remove(id) {
  const rows = await load();
  const next = rows.filter((r) => r.id !== id);
  if (next.length === rows.length) return false;
  await save(next);
  return true;
}
