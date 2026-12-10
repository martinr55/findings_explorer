/**
 * Shared domain types for findings_explorer.
 * Zod schemas live in `src/data/schemas.ts`; this module re-exports inferred types.
 */

export type {
  CanonicalFindingType,
  RawFinding,
  FindingsMeta,
  FindingsEnvelope,
  UrlSafety,
  FindingFlags,
  NotesPresence,
  Finding,
} from "./data/schemas.js";

/** @deprecated Prefer CanonicalFindingType; kept for stub compatibility. */
export type FindingType = import("./data/schemas.js").CanonicalFindingType | string;
