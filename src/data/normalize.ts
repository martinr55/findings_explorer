/**
 * Normalization for findings: synthetic keys, caseId expand, observedAt → UTC,
 * entity trim, type aliases, URL allowlist flags, near-dup flags.
 * See docs/data-quality.md.
 */
import type {
  Finding,
  FindingFlags,
  NotesPresence,
  RawFinding,
  UrlSafety,
} from "./schemas.js";

/** Map trimmed/lowered type aliases onto the canonical set. */
const TYPE_ALIASES: Record<string, string> = {
  ip: "ip",
  ipv4: "ip",
  handle: "handle",
  wallet: "wallet",
  alias: "alias",
  domain: "domain",
  email: "email",
};

const CANONICAL_TYPES = new Set(Object.values(TYPE_ALIASES));

export function canonicalizeType(rawType: string): string {
  const trimmed = rawType.trim().toLowerCase();
  return TYPE_ALIASES[trimmed] ?? trimmed;
}

export function normalizeCaseIds(
  caseId: string | string[] | null,
): string[] {
  if (caseId === null) {
    return [];
  }
  const values = Array.isArray(caseId) ? caseId : [caseId];
  return values.map((c) => c.trim().toLowerCase()).filter((c) => c.length > 0);
}

export function normalizeObservedAt(value: string | number): string {
  let ms: number;
  if (typeof value === "number") {
    ms = value;
  } else {
    ms = Date.parse(value);
  }
  if (!Number.isFinite(ms)) {
    throw new Error(`Unparseable observedAt: ${JSON.stringify(value)}`);
  }
  return new Date(ms).toISOString();
}

export function assessUrl(sourceUrl: string | undefined): UrlSafety {
  if (sourceUrl === undefined) {
    return { original: null, safe: false, scheme: null };
  }
  const original = sourceUrl;
  if (original.trim() === "") {
    return { original, safe: false, scheme: null };
  }
  let scheme: string | null = null;
  try {
    const parsed = new URL(original);
    scheme = parsed.protocol.replace(/:$/, "").toLowerCase();
  } catch {
    // Relative / non-URL strings have no scheme.
    scheme = null;
  }
  const safe = scheme === "http" || scheme === "https";
  return { original, safe, scheme };
}

/**
 * Infer a coarse entity shape for type/entity mismatch checks.
 * Returns null when shape is ambiguous (e.g. unicode aliases).
 */
export function inferEntityShape(entity: string): string | null {
  const e = entity.trim();
  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(e)) {
    return "ip";
  }
  if (/^0x[a-fA-F0-9]{40}$/.test(e)) {
    return "wallet";
  }
  if (e.includes("@")) {
    return "email";
  }
  // domain-like: labels separated by dots, no spaces
  if (
    /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i.test(
      e,
    )
  ) {
    return "domain";
  }
  // handle-like latin identifier
  if (/^[a-z0-9_]+$/i.test(e)) {
    return "handle";
  }
  return null;
}

function typesCompatible(declared: string, shape: string): boolean {
  if (declared === shape) {
    return true;
  }
  // handle ↔ alias are interchangeable for shape purposes (F-10276).
  const soft = new Set(["handle", "alias"]);
  if (soft.has(declared) && soft.has(shape)) {
    return true;
  }
  return false;
}

export function hasTypeEntityMismatch(
  canonicalType: string,
  entity: string,
): boolean {
  const shape = inferEntityShape(entity);
  if (!shape) {
    return false;
  }
  // Non-canonical declared types (e.g. "url") always mismatch a clear shape.
  if (!CANONICAL_TYPES.has(canonicalType)) {
    return true;
  }
  return !typesCompatible(canonicalType, shape);
}

function notesPresenceOf(raw: RawFinding): NotesPresence {
  if (!Object.prototype.hasOwnProperty.call(raw, "notes")) {
    return "absent";
  }
  if (raw.notes === null) {
    return "null";
  }
  return "present";
}

function syntheticKey(index: number, id: string): string {
  return `${index}:${id}`;
}

/**
 * Normalize URL for near-dup comparison: drop utm_* params and trailing slash.
 */
export function normalizeUrlForCompare(url: string | undefined): string {
  if (url === undefined || url.trim() === "") {
    return "";
  }
  try {
    const parsed = new URL(url);
    for (const key of [...parsed.searchParams.keys()]) {
      if (key.toLowerCase().startsWith("utm_")) {
        parsed.searchParams.delete(key);
      }
    }
    let pathname = parsed.pathname;
    if (pathname.length > 1 && pathname.endsWith("/")) {
      pathname = pathname.slice(0, -1);
    }
    const query = parsed.searchParams.toString();
    return `${parsed.protocol}//${parsed.host}${pathname}${query ? `?${query}` : ""}`;
  } catch {
    return url.trim();
  }
}

function observedAtMs(value: string | number): number {
  return typeof value === "number" ? value : Date.parse(value);
}

function caseIdFingerprint(caseId: string | string[] | null): string {
  if (caseId === null) {
    return "null";
  }
  if (Array.isArray(caseId)) {
    return JSON.stringify(caseId.map((c) => c.trim().toLowerCase()));
  }
  return JSON.stringify(caseId.trim().toLowerCase());
}

interface DupSignature {
  entityKey: string;
  typeKey: string;
  urlKey: string;
  observedMs: number;
  notesKey: string;
  caseKey: string;
}

function dupSignature(raw: RawFinding): DupSignature {
  return {
    entityKey: raw.entity.trim().toLowerCase(),
    typeKey: raw.type.trim().toLowerCase(),
    urlKey: normalizeUrlForCompare(raw.sourceUrl),
    observedMs: observedAtMs(raw.observedAt),
    notesKey: raw.notes ?? "",
    caseKey: caseIdFingerprint(raw.caseId),
  };
}

function signaturesMatch(a: DupSignature, b: DupSignature): boolean {
  return (
    a.entityKey === b.entityKey &&
    a.typeKey === b.typeKey &&
    a.urlKey === b.urlKey &&
    a.observedMs === b.observedMs &&
    a.notesKey === b.notesKey &&
    a.caseKey === b.caseKey
  );
}

/**
 * Pair F-200xx near-duplicates with their pre-F-20 mates (1:1).
 * Returns map of finding index → partner index.
 */
export function findNearDuplicatePairs(
  rawFindings: RawFinding[],
): Map<number, number> {
  const pairs = new Map<number, number>();
  const preIndices: number[] = [];
  const nearIndices: number[] = [];

  rawFindings.forEach((raw, index) => {
    if (raw.id.startsWith("F-20")) {
      nearIndices.push(index);
    } else {
      preIndices.push(index);
    }
  });

  const usedPre = new Set<number>();

  for (const nearIndex of nearIndices) {
    const nearSig = dupSignature(rawFindings[nearIndex]!);
    let match: number | undefined;
    for (const preIndex of preIndices) {
      if (usedPre.has(preIndex)) {
        continue;
      }
      if (signaturesMatch(nearSig, dupSignature(rawFindings[preIndex]!))) {
        match = preIndex;
        break;
      }
    }
    if (match !== undefined) {
      usedPre.add(match);
      pairs.set(nearIndex, match);
      pairs.set(match, nearIndex);
    }
  }

  return pairs;
}

function buildOriginalSnapshot(raw: RawFinding): RawFinding {
  // Preserve optional notes absence vs null by reconstructing from own keys.
  const snapshot: RawFinding = {
    id: raw.id,
    type: raw.type,
    entity: raw.entity,
    caseId: Array.isArray(raw.caseId) ? [...raw.caseId] : raw.caseId,
    observedAt: raw.observedAt,
  };
  if (Object.prototype.hasOwnProperty.call(raw, "sourceUrl")) {
    snapshot.sourceUrl = raw.sourceUrl;
  }
  if (Object.prototype.hasOwnProperty.call(raw, "notes")) {
    snapshot.notes = raw.notes;
  }
  return snapshot;
}

export function normalizeFinding(
  raw: RawFinding,
  index: number = 0,
  options: {
    duplicateOfKey?: string | null;
    idCollision?: boolean;
  } = {},
): Finding {
  const entity = raw.entity.trim();
  const type = canonicalizeType(raw.type);
  const url = assessUrl(raw.sourceUrl);
  const notesPresence = notesPresenceOf(raw);
  const notes =
    notesPresence === "present" ? (raw.notes as string) : null;

  const duplicateOfKey = options.duplicateOfKey ?? null;
  const flags: FindingFlags = {
    typeEntityMismatch: hasTypeEntityMismatch(type, entity),
    unsafeUrl: !url.safe,
    nearDuplicate: duplicateOfKey != null,
    duplicateOfKey,
    idCollision: options.idCollision ?? false,
  };

  return {
    key: syntheticKey(index, raw.id),
    id: raw.id,
    type,
    originalType: raw.type,
    entity,
    entityKey: entity.toLowerCase(),
    caseIds: normalizeCaseIds(raw.caseId),
    observedAt: normalizeObservedAt(raw.observedAt),
    url,
    notes,
    notesPresence,
    flags,
    original: buildOriginalSnapshot(raw),
  };
}

export function normalizeFindings(rawFindings: RawFinding[]): Finding[] {
  const idCounts = new Map<string, number>();
  for (const raw of rawFindings) {
    idCounts.set(raw.id, (idCounts.get(raw.id) ?? 0) + 1);
  }

  const dupPairs = findNearDuplicatePairs(rawFindings);

  return rawFindings.map((raw, index) => {
    const partnerIndex = dupPairs.get(index);
    const duplicateOfKey =
      partnerIndex !== undefined
        ? syntheticKey(partnerIndex, rawFindings[partnerIndex]!.id)
        : null;

    return normalizeFinding(raw, index, {
      duplicateOfKey,
      idCollision: (idCounts.get(raw.id) ?? 0) > 1,
    });
  });
}
