# findings_explorer

Explore and search an OSINT findings dataset over REST and MCP.

**Stage 4 (current):** data ingestion and normalization — Zod-validated load of `data/findings.json`, synthetic keys, case/URL/timestamp cleanup, in-memory repository. Search ranking, full API/MCP tools, UI logic, and Podman packaging come later.

## Stack

| Layer | Choice |
|-------|--------|
| Backend | Node.js + TypeScript, Express |
| Frontend | React + Vite (`frontend/`) |
| Validation | Zod |
| Data | In-memory repository (`src/data/`) |
| MCP | `@modelcontextprotocol/server` (v2 Streamable HTTP, MCP 2026-07-28) — placeholder |
| Tests | Vitest |
| Container | Stub `Containerfile` only — full Podman later |

## Prerequisites

- Node.js 20+
- npm 10+

## Install

```bash
# API / backend
npm install

# Frontend
npm install --prefix frontend
```

## Run locally (dev)

```bash
# API server (http://localhost:3000) — loads + normalizes findings at boot
npm run dev

# Frontend Vite dev server (separate terminal)
npm run dev:frontend
```

Useful endpoints:

- `GET /health` — `{ status: "ok", findingsLoaded, findingsCount }`
- `GET /api/findings` — `501` placeholder (Stage 5+)
- `ALL /mcp` — `501` placeholder

## Test

```bash
npm test
```

Ingestion tests cover duplicate ids, multi-case / null case, timestamp parse, unsafe URLs, preserved XSS/injection notes, and F-200xx near-dup flags.

## Data

Dataset: [`data/findings.json`](data/findings.json). Quality notes and normalization guidance: [`docs/data-quality.md`](docs/data-quality.md).

Pipeline:

1. `loader.ts` — read `{_meta, findings}` envelope, Zod-validate
2. `normalize.ts` — synthetic `key`, `caseIds[]`, UTC `observedAt`, type aliases, URL safety flags, near-dup flags (no deletes)
3. `repository.ts` — in-memory `list` / `getById` (collision-aware) / `getByCase` / `getByKey`

## Layout

```
data/findings.json
docs/data-quality.md
src/
  api/routes.ts
  data/{schemas,loader,normalize,repository}.ts
  mcp/server.ts
  search/search.ts
  services/findings.ts
  types.ts
  server.ts
frontend/          # Vite + React
tests/             # Vitest (smoke + ingestion)
Containerfile      # stub — Podman comes later
```

## Podman

Container packaging is intentionally deferred. The root `Containerfile` / `.containerignore` are minimal stubs only.
