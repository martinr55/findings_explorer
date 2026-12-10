/**
 * Application service for findings queries.
 * Wraps the in-memory repository (search ranking comes in a later stage).
 */
import { findingsRepository } from "../data/repository.js";
import type { Finding } from "../types.js";

export async function listFindings(): Promise<Finding[]> {
  return findingsRepository.list();
}

export async function getFindingsById(id: string): Promise<Finding[]> {
  return findingsRepository.getById(id);
}

export async function getFindingsByCase(caseId: string): Promise<Finding[]> {
  return findingsRepository.getByCase(caseId);
}

export async function getFindingByKey(
  key: string,
): Promise<Finding | undefined> {
  return findingsRepository.getByKey(key);
}
