# Hypothesis Tracker (POC)

A spreadsheet-style web app for tracking research hypotheses — a "better than Excel"
replacement for the Hypothesis tracker sheet. Built as a proof of concept.

## Stack

- **Backend:** Node.js + Express, with a JSON-file store (`server/data/`). Zero external services.
- **Frontend:** React + Vite, rendering an editable, spreadsheet-like grid.

## Concept

A **standardized intake format** every project must complete before moving
forward. You capture the project's **key client questions**, then each
**hypothesis** is filled in via a structured form where every component is a
distinct, required section. The project is only "cleared to move forward" once
**every key question is addressed** — i.e. linked to at least one hypothesis
that is itself fully complete.

## Features

- **Three-pane layout** (built with Tailwind):
  - **Key client questions** tracker (left) — add questions; live "addressed / open" status per question.
  - **Hypotheses** list (middle) — each row shows priority, status, and a completeness badge.
  - **Detail panel** (right) — the standardized form; each Excel component is its own labeled, required/optional section with a filled ✓ indicator.
- **Required components** (all except Comments): Priority, Status, ≥1 linked Client Question, Section, Hypothesis Category, Hypothesis, Observations, and ≥1 Validation source.
- **Project gate**: a banner + progress bar; the **Move forward** button stays disabled until every key question is addressed by a complete hypothesis.
- **Dropdowns**: Priority (High / Medium / Low), Status (Not started / In progress / Validated / Rejected / On hold).
- **Validation sources** as toggle buttons (replacing the Excel blue cells): Company data · Market benchmarks · Internal interviews · Qual interviews.
- Auto-save: edits are debounced and persisted automatically.
- Starts empty — no example data.

## Components (per hypothesis)

`Priority` · `Status` · `Client question addressed` · `Section` ·
`Hypothesis Category` · `Hypothesis` · `Observations / Reason(s) to believe` ·
`To be validated with` (4 sources) · `Comments` *(optional)*

## Getting started

```bash
npm install      # installs server + client (npm workspaces)
npm run dev       # starts API (localhost:3001) and client (localhost:5173) together
```

Then open http://localhost:5173.

### Other scripts

```bash
npm run build         # production build of the client
npm run dev:server    # run only the API
npm run dev:client    # run only the client
npm start             # run the API in production mode
```

## Data

Hypotheses and questions are stored in `server/data/hypotheses.json` and
`server/data/questions.json`, created empty on first run (both gitignored).
Delete them to reset.

## Notes / next steps

This is a POC. Likely follow-ups for a fully-fledged app: a real database,
document upload + AI to extract key questions automatically, the Data wish list
tab, multiple projects, user accounts, and Excel/CSV import-export.
