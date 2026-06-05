# Hypothesis Tracker (POC)

A spreadsheet-style web app for tracking research hypotheses — a "better than Excel"
replacement for the Hypothesis tracker sheet. Built as a proof of concept.

## Stack

- **Backend:** Node.js + Express, with a JSON-file store (`server/data/`). Zero external services.
- **Frontend:** React + Vite, rendering an editable, spreadsheet-like grid.

## Features

- Editable grid with one row per hypothesis.
- **Priority** and **Status** dropdowns:
  - Priority: High / Medium / Low
  - Status: Not started / In progress / Validated / Rejected / On hold
- **"To be validated with"** toggles (checkboxes, replacing the Excel blue cells):
  Company data · Market benchmarks · Internal interviews · Qual interviews
- Multi-line **Hypothesis** and **Observations** cells that preserve line breaks and auto-grow.
- Add / delete hypotheses, search, and filter by status.
- Auto-save: edits are debounced and persisted to the backend automatically.
- Seeded with 3 sample hypotheses.

## Columns

`#` · `Priority` · `Client Q` · `Status` · `Section` · `Hypothesis Category` ·
`Hypothesis` · `Observations / Reason(s) to believe` · `Company data` ·
`Market benchmarks` · `Internal interviews` · `Qual interviews` · `Comments`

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

Hypotheses are stored in `server/data/hypotheses.json`, created from
`server/data/seed.json` on first run. Delete `hypotheses.json` to reset to the seed.

## Notes / next steps

This is a POC. Likely follow-ups for a fully-fledged app: a real database, the
Client questions + Data wish list tabs, linking hypotheses to client questions,
user accounts, and Excel/CSV import-export.
