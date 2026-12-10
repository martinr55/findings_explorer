/**
 * Loads findings from data/findings.json.
 * Must read `findings` from the `{_meta, findings}` envelope.
 * Implementation: later stage.
 */
import type { FindingsEnvelope, RawFinding } from "../types.js";

export async function loadFindingsEnvelope(
  _path?: string,
): Promise<FindingsEnvelope> {
  throw new Error("loadFindingsEnvelope: not implemented yet");
}

export async function loadRawFindings(_path?: string): Promise<RawFinding[]> {
  throw new Error("loadRawFindings: not implemented yet");
}
