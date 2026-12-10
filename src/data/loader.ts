/**
 * Loads findings from data/findings.json.
 * Reads `findings` from the `{_meta, findings}` envelope and validates with Zod.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  findingsEnvelopeSchema,
  type FindingsEnvelope,
  type RawFinding,
} from "./schemas.js";

const DEFAULT_DATA_PATH = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../data/findings.json",
);

export function defaultFindingsPath(): string {
  return process.env.FINDINGS_DATA_PATH
    ? path.resolve(process.env.FINDINGS_DATA_PATH)
    : DEFAULT_DATA_PATH;
}

export async function loadFindingsEnvelope(
  filePath: string = defaultFindingsPath(),
): Promise<FindingsEnvelope> {
  const rawText = await readFile(filePath, "utf8");
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText) as unknown;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    throw new Error(`Failed to parse findings JSON at ${filePath}: ${message}`);
  }

  const result = findingsEnvelopeSchema.safeParse(parsed);
  if (!result.success) {
    const issue = result.error.issues[0];
    const where = issue?.path?.length ? issue.path.join(".") : "(root)";
    throw new Error(
      `Invalid findings envelope at ${filePath}: ${where}: ${issue?.message ?? "validation failed"}`,
    );
  }

  return result.data;
}

export async function loadRawFindings(
  filePath: string = defaultFindingsPath(),
): Promise<RawFinding[]> {
  const envelope = await loadFindingsEnvelope(filePath);
  return envelope.findings;
}
