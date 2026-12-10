/**
 * In-memory findings repository (placeholder).
 * Later: load once at boot, query by id/key/case/type.
 */
import type { Finding } from "../types.js";

export class FindingsRepository {
  private items: Finding[] = [];

  async load(): Promise<void> {
    // Stage 4+: load + normalize into memory
    this.items = [];
  }

  all(): Finding[] {
    return this.items;
  }

  findById(_id: string): Finding[] {
    // ids are not unique — returns all matches
    return [];
  }
}
