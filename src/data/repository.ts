/**
 * In-memory findings repository.
 * Loads once from disk, normalizes, and exposes collision-aware queries.
 */
import {
  defaultFindingsPath,
  loadFindingsEnvelope,
  loadRawFindings,
} from "./loader.js";
import { normalizeFindings } from "./normalize.js";
import type { Finding, FindingsMeta } from "./schemas.js";

export class FindingsRepository {
  private items: Finding[] = [];
  private byId = new Map<string, Finding[]>();
  private byKey = new Map<string, Finding>();
  private byCase = new Map<string, Finding[]>();
  private meta: FindingsMeta | undefined;
  private loaded = false;

  isLoaded(): boolean {
    return this.loaded;
  }

  metaInfo(): FindingsMeta | undefined {
    return this.meta;
  }

  async load(filePath: string = defaultFindingsPath()): Promise<void> {
    const envelope = await loadFindingsEnvelope(filePath);
    this.meta = envelope._meta;
    const findings = normalizeFindings(envelope.findings);
    this.replaceAll(findings);
    this.loaded = true;
  }

  /** Replace store contents (useful for tests). */
  replaceAll(findings: Finding[]): void {
    this.items = findings;
    this.byId = new Map();
    this.byKey = new Map();
    this.byCase = new Map();

    for (const finding of findings) {
      this.byKey.set(finding.key, finding);

      const idBucket = this.byId.get(finding.id);
      if (idBucket) {
        idBucket.push(finding);
      } else {
        this.byId.set(finding.id, [finding]);
      }

      for (const caseId of finding.caseIds) {
        const caseBucket = this.byCase.get(caseId);
        if (caseBucket) {
          caseBucket.push(finding);
        } else {
          this.byCase.set(caseId, [finding]);
        }
      }
    }

    this.loaded = true;
  }

  list(): Finding[] {
    return this.items;
  }

  /** @deprecated Prefer list(). */
  all(): Finding[] {
    return this.list();
  }

  /**
   * Collision-aware lookup by dataset id.
   * Duplicate ids (F-10401, F-10578) return multiple findings.
   */
  getById(id: string): Finding[] {
    return this.byId.get(id) ?? [];
  }

  /** @deprecated Prefer getById(). */
  findById(id: string): Finding[] {
    return this.getById(id);
  }

  getByKey(key: string): Finding | undefined {
    return this.byKey.get(key);
  }

  getByCase(caseId: string): Finding[] {
    return this.byCase.get(caseId.trim().toLowerCase()) ?? [];
  }

  size(): number {
    return this.items.length;
  }

  caseCount(): number {
    return this.byCase.size;
  }
}

/** Process-wide repository used by the HTTP server boot path. */
export const findingsRepository = new FindingsRepository();

/** Convenience: load raw rows without storing (tests / scripts). */
export async function loadNormalizedFindings(
  filePath?: string,
): Promise<Finding[]> {
  const raw = await loadRawFindings(filePath);
  return normalizeFindings(raw);
}
