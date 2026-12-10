# findings_explorer

Explore and search an OSINT findings dataset over REST and MCP.

This repository is in early scaffolding: local Node/TypeScript tooling, stubs, and a Vite React shell are in place. Data normalization, search, full API/MCP tools, UI logic, and Podman packaging come in later stages.

## Stack

| Layer | Choice |
|-------|--------|
| Backend | Node.js + TypeScript, Express |
| Frontend | React + Vite (`frontend/`) |
| Validation | Zod |
| Search / data | Placeholders (in-memory later) |
| MCP | `@modelcontextprotocol/server` (v2 Streamable HTTP, MCP 2026-07-28) |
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
# API server (http://localhost:3000)
npm run dev

# Frontend Vite dev server (separate terminal)
npm run dev:frontend
```

Useful endpoints while scaffolding:

- `GET /health` — `{ status: "ok" }`
- `GET /api/findings` — `501` placeholder
- `ALL /mcp` — `501` placeholder

## Test

```bash
npm test
```

## Data

Dataset: [`data/findings.json`](data/findings.json). Quality notes and normalization guidance: [`docs/data-quality.md`](docs/data-quality.md).

## Layout

```
data/findings.json
docs/data-quality.md
src/
  api/routes.ts
  data/{loader,normalize,repository}.ts
  mcp/server.ts
  search/search.ts
  services/findings.ts
  types.ts
  server.ts
frontend/          # Vite + React
tests/             # Vitest
Containerfile      # stub — Podman comes later
```

## Podman

Container packaging is intentionally deferred. The root `Containerfile` / `.containerignore` are minimal stubs only.
