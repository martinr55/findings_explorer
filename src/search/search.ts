/**
 * Search over in-memory findings (placeholder).
 * Later: filter by q / type / caseId with bilingual/diacritic-aware matching.
 */
import type { Finding } from "../types.js";

export interface SearchQuery {
  q?: string;
  type?: string;
  caseId?: string;
}

export function searchFindings(
  _items: Finding[],
  _query: SearchQuery,
): Finding[] {
  throw new Error("searchFindings: not implemented yet");
}
