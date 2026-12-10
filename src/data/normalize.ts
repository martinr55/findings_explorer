/**
 * Normalization helpers for findings (entity trim/casefold, caseId expand,
 * observedAt → UTC instant, URL allowlist / utm strip, type aliases).
 * Implementation: later stage. See docs/data-quality.md.
 */
import type { Finding, RawFinding } from "../types.js";

export function normalizeFinding(_raw: RawFinding, _index?: number): Finding {
  throw new Error("normalizeFinding: not implemented yet");
}

export function normalizeFindings(_raw: RawFinding[]): Finding[] {
  throw new Error("normalizeFindings: not implemented yet");
}
