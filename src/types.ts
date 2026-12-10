/**
 * Shared domain types for findings_explorer.
 * Full Zod schemas and normalization land in a later stage.
 */

/** Canonical entity types after cleanup (casing/whitespace aliases map here). */
export type FindingType =
  | "ip"
  | "handle"
  | "wallet"
  | "alias"
  | "domain"
  | "email"
  | string;

/**
 * Raw finding as loaded from data/findings.json before normalization.
 * Note: `id` is not unique in the dataset (see docs/data-quality.md).
 */
export interface RawFinding {
  id: string;
  type: string;
  entity: string;
  /** string | string[] | null in source data */
  caseId: string | string[] | null;
  /** ISO string or unix-ms number in source data */
  observedAt: string | number;
  sourceUrl?: string;
  notes?: string | null;
}

export interface FindingsMeta {
  count?: number;
  generatedWithSeed?: number | string;
  [key: string]: unknown;
}

export interface FindingsEnvelope {
  _meta?: FindingsMeta;
  findings: RawFinding[];
}

/**
 * Normalized finding shape (placeholder — fields TBD in Stage 4+).
 * Prefer a synthetic stable key for UI lists; do not treat `id` alone as PK.
 */
export interface Finding {
  /** Dataset id (may collide). */
  id: string;
  /** Stable key for lists / routes (e.g. index+id) — assigned later. */
  key?: string;
  type: FindingType;
  entity: string;
  caseIds: string[];
  observedAt: string;
  sourceUrl: string | null;
  notes: string | null;
}
