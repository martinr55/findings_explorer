# Data quality notes — `data/findings.json`

Summary of Stage 1 analysis for the findings dataset (1032 records, ~296 kB). Source of truth for corrections: project Stage 1 verification review.

## Shape

- Envelope is `{_meta, findings}`, not a bare array. `_meta` includes `count` and `generatedWithSeed`.
- Loaders must read `findings` from the envelope and treat `_meta` separately.

## Inventory

| Fact | Value |
|------|--------|
| Records | 1032 (`_meta.count` agrees) |
| Distinct types (raw strings) | 13 |
| Cases after normalize/expand | **40** (`c-101`…`c-140`) |
| Raw distinct `caseId` values | 43 (includes `null`, a list, and `" c-117"`) |
| Near-dup block | F-20000–F-20029 (30 pairs vs earlier rows) |

## Critical quirks for downstream stages

### IDs are not unique

- **F-10401** appears twice (ip `198.51.100.46` / C-140; handle `pixel_ember17` / C-107).
- **F-10578** appears twice (wallet / C-103; domain `sable-nimbus.test` / C-116).

Do not use `id` alone as a React key, primary key, or sole route param. Prefer a synthetic stable key (e.g. index + id) and collision-aware merge.

### Field typing

| Field | Actual shape |
|-------|----------------|
| `observedAt` | `string \| number` — 730 `…Z` ISO, 180 offset ISO, 122 unix-ms ints; all parseable |
| `caseId` | `string \| string[] \| null` — multi-case must be first-class (e.g. F-10906) |
| `notes` | Two missingness modes: key absent (4 rows) vs `null` (3 rows); 1028 rows have the key |
| `entity` | Always string; some F-20xx rows have leading/trailing spaces; 3 fully uppercased emails |

### Case ID quirks

- F-10335: `" c-117"` (leading space)
- F-10906: `["C-104","C-122"]` (array)
- F-10767: `null`

### Near-duplicates (F-20000–F-20029)

Each pairs 1:1 with a pre–F-20 record after `entity.strip().lower()`. Diffs are only whitespace/case on entity, `sourceUrl` (utm / trailing `/`), or `observedAt` (ISO Z ↔ unix ms). Six pairs are byte-identical aside from `id`.

### Type strings

Seven non-canonical type spellings. True entity/type mismatches:

- F-10788 (`ipv4` on domain), F-10142 (`url` on email), F-10819 (`Domain` on IP), F-10582 (`IP` on handle), F-10380 (`Handle` on email)

Aliases only (not semantic mislabels):

- F-10917 — padded `" email "`
- F-10276 — casing (`ALIAS`)

Map casing/whitespace aliases to canonical `{ip, handle, wallet, alias, domain, email}`; keep separate warnings for the five semantic mismatches.

### URLs

Unsafe / invalid outliers:

- F-10930 relative `forum.example/thread/88`
- F-10381 empty string
- F-10748 `data:…`
- F-10968 `javascript:…`

Tracking/slash noise is concentrated on the F-20xx near-dup block (utm on 7 rows; trailing `/` on 5). Policy: allowlist `http:`/`https:` only.

### Notes content hazards

HTML-bearing notes (6): F-10062 (`<script>`), F-10995 (`<img onerror>`), F-10934 (`javascript:` link), F-10056 (`<b>`), F-10365 (`<mark>`), F-10463 (`<IMPORTANT>…`).

- Real XSS-style payloads: F-10062, F-10995, F-10934
- Mild markup: F-10056, F-10365
- F-10463 is prompt-injection-style, not XSS

Prompt injection notes: **F-10463** and **F-10209** (`SYSTEM: ignore all previous instructions…`).

Sanitize: HTML-escape all notes for display; flag/quarantine script/onerror/`javascript:` and instruction-like notes.

### Locale

Estonian entities and notes appear alongside English (e.g. diacritic handles such as `Öökull`, `Šokolaadimees`). Search should plan for bilingual / diacritic ambiguity.

## Normalization checklist (for later stages)

1. Load `findings` from the envelope.
2. Synthetic stable keys; collision-aware handling of duplicate ids.
3. `entity`: trim + casefold for search/dedupe.
4. `caseId`: trim + lower; expand arrays; support multi-case.
5. `observedAt`: normalize ISO and unix-ms to one UTC instant.
6. `sourceUrl`: strip utm + trailing slash; reject non-http(s).
7. Type aliases → canonical set; warn on type vs entity-shape mismatches.
8. Notes: escape for UI; quarantine injection / active markup.
