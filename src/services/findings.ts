/**
 * Application service for findings queries.
 * Implementation: later stage (wraps repository + search).
 */
import type { Finding } from "../types.js";

export async function listFindings(): Promise<Finding[]> {
  throw new Error("listFindings: not implemented yet");
}

export async function getFindingsById(_id: string): Promise<Finding[]> {
  throw new Error("getFindingsById: not implemented yet");
}
