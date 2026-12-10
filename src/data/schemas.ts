/**
 * Zod schemas for raw findings envelope and normalized findings.
 * See docs/data-quality.md.
 */
import { z } from "zod";

/** Canonical entity types after alias / casing cleanup. */
export const canonicalFindingTypeSchema = z.enum([
  "ip",
  "handle",
  "wallet",
  "alias",
  "domain",
  "email",
]);

export type CanonicalFindingType = z.infer<typeof canonicalFindingTypeSchema>;

export const rawFindingSchema = z.object({
  id: z.string().min(1),
  type: z.string(),
  entity: z.string(),
  caseId: z.union([z.string(), z.array(z.string()), z.null()]),
  observedAt: z.union([z.string(), z.number()]),
  sourceUrl: z.string().optional(),
  notes: z.string().nullable().optional(),
});

export type RawFinding = z.infer<typeof rawFindingSchema>;

export const findingsMetaSchema = z
  .object({
    count: z.number().optional(),
    generatedWithSeed: z.union([z.number(), z.string()]).optional(),
    description: z.string().optional(),
  })
  .passthrough();

export type FindingsMeta = z.infer<typeof findingsMetaSchema>;

export const findingsEnvelopeSchema = z.object({
  _meta: findingsMetaSchema.optional(),
  findings: z.array(rawFindingSchema),
});

export type FindingsEnvelope = z.infer<typeof findingsEnvelopeSchema>;

export const urlSafetySchema = z.object({
  original: z.string().nullable(),
  /** True only when scheme is http: or https:. */
  safe: z.boolean(),
  scheme: z.string().nullable(),
});

export type UrlSafety = z.infer<typeof urlSafetySchema>;

export const findingFlagsSchema = z.object({
  /** Declared type (after canonicalize) conflicts with entity shape. */
  typeEntityMismatch: z.boolean(),
  /** sourceUrl is missing or not http(s). */
  unsafeUrl: z.boolean(),
  /** Part of an F-200xx near-duplicate pair (or its pre-F-20 mate). */
  nearDuplicate: z.boolean(),
  /** Stable key of the paired near-duplicate, when known. */
  duplicateOfKey: z.string().nullable(),
  /** Dataset `id` appears more than once. */
  idCollision: z.boolean(),
});

export type FindingFlags = z.infer<typeof findingFlagsSchema>;

export const notesPresenceSchema = z.enum(["absent", "null", "present"]);

export type NotesPresence = z.infer<typeof notesPresenceSchema>;

/**
 * Normalized finding. `id` is not unique; use `key` for lists / lookups.
 * Original raw fields are preserved under `original`.
 */
export const findingSchema = z.object({
  /** Stable synthetic key: `${index}:${id}` (file order). */
  key: z.string(),
  id: z.string(),
  /** Canonical type after trim/lower + alias map. */
  type: z.string(),
  /** Raw `type` string before cleanup. */
  originalType: z.string(),
  /** Entity with surrounding whitespace trimmed. */
  entity: z.string(),
  /** trim + lower — for dedupe / search. */
  entityKey: z.string(),
  /** Expanded, trim+lower case ids (empty when raw was null). */
  caseIds: z.array(z.string()),
  /** UTC ISO-8601 instant with `Z`. */
  observedAt: z.string(),
  url: urlSafetySchema,
  notes: z.string().nullable(),
  notesPresence: notesPresenceSchema,
  flags: findingFlagsSchema,
  /** Full raw record as loaded (notes key may be absent). */
  original: rawFindingSchema,
});

export type Finding = z.infer<typeof findingSchema>;
