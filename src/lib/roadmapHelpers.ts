import {
  CHANGELOG_STAGE_ID,
  ROADMAP_STAGES,
  type RoadmapArea,
  type RoadmapItem,
  type RoadmapStage,
  type RoadmapStageId,
} from "@/data/roadmap";

export interface NormalizedRoadmapEntry {
  id: string;
  stage: RoadmapStageId;
  sortOrder: number;
  updatedAt: Date | null;
  item: RoadmapItem;
}

const VALID_STAGES = new Set<RoadmapStageId>([
  "in-progress",
  "up-next",
  "exploring",
  "shipped",
  "not-planned",
]);

const VALID_AREAS = new Set<RoadmapArea>([
  "Platform",
  "AI & Workflows",
  "CMS & Content",
  "Billing & Auth",
  "Performance",
  "Integrations",
  "Security",
  "Scope",
]);

function readString(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function readDate(value: unknown): Date | null {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value;
  }
  if (typeof value === "string" && value.trim().length > 0) {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }
  return null;
}

function sanitizeHref(value: unknown): string | undefined {
  const raw = readString(value);
  if (!raw) return undefined;
  if (
    raw.startsWith("/") ||
    raw.startsWith("https://") ||
    raw.startsWith("http://")
  ) {
    return raw;
  }
  return undefined;
}

function readSortOrder(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) {
    return Math.trunc(value);
  }
  if (typeof value === "string" && value.trim().length > 0) {
    const parsed = Number.parseInt(value, 10);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }
  return 100;
}

export function normalizeEmDashRoadmapEntry(raw: {
  id: string;
  data: Record<string, unknown>;
}): NormalizedRoadmapEntry | null {
  const data = raw.data ?? {};
  const title = readString(data.title);
  const description = readString(data.description);
  const stageRaw = readString(data.stage) as RoadmapStageId | undefined;

  if (!title || !description || !stageRaw || !VALID_STAGES.has(stageRaw)) {
    return null;
  }

  const areaRaw = readString(data.area) as RoadmapArea | undefined;
  const area: RoadmapArea =
    areaRaw && VALID_AREAS.has(areaRaw) ? areaRaw : "Platform";

  const href = sanitizeHref(data.link_url);
  const linkLabel = href ? readString(data.link_label) : undefined;
  const shippedAtDate = readDate(data.shipped_at) ?? readDate(data.shippedAt);
  const shippedAt = shippedAtDate
    ? shippedAtDate.toISOString().slice(0, 10)
    : undefined;

  const updatedAt =
    readDate(data.updatedAt) ??
    readDate(data.updated_at) ??
    shippedAtDate ??
    readDate(data.publishedAt) ??
    readDate(data.published_at) ??
    readDate(data.createdAt) ??
    readDate(data.created_at);

  return {
    id: raw.id,
    stage: stageRaw,
    sortOrder: readSortOrder(data.sort_order),
    updatedAt,
    item: {
      title,
      area,
      description,
      ...(href ? { href } : {}),
      ...(linkLabel ? { linkLabel } : {}),
      ...(shippedAt ? { shippedAt } : {}),
    },
  };
}

export function groupRoadmapEntries(
  entries: NormalizedRoadmapEntry[]
): RoadmapStage[] {
  const byStage = new Map<RoadmapStageId, NormalizedRoadmapEntry[]>();

  for (const entry of entries) {
    const list = byStage.get(entry.stage) ?? [];
    list.push(entry);
    byStage.set(entry.stage, list);
  }

  return ROADMAP_STAGES.map((stageMeta) => {
    const grouped = (byStage.get(stageMeta.id) ?? []).slice().sort((a, b) => {
      if (
        stageMeta.id === CHANGELOG_STAGE_ID &&
        a.item.shippedAt &&
        b.item.shippedAt &&
        a.item.shippedAt !== b.item.shippedAt
      ) {
        return b.item.shippedAt.localeCompare(a.item.shippedAt, "en");
      }
      if (a.sortOrder !== b.sortOrder) {
        return a.sortOrder - b.sortOrder;
      }
      return a.item.title.localeCompare(b.item.title, "en");
    });

    return {
      id: stageMeta.id,
      label: stageMeta.label,
      summary: stageMeta.summary,
      tone: stageMeta.tone,
      items: grouped.map((entry) => entry.item),
    };
  });
}

export function splitRoadmapAndChangelog(stages: RoadmapStage[]): {
  roadmapStages: RoadmapStage[];
  changelogStage: RoadmapStage;
} {
  const fallbackShipped = ROADMAP_STAGES.find(
    (stage) => stage.id === CHANGELOG_STAGE_ID
  );
  const changelogStage = stages.find(
    (stage) => stage.id === CHANGELOG_STAGE_ID
  ) ?? {
    id: CHANGELOG_STAGE_ID,
    label: fallbackShipped?.label ?? "Recently Shipped",
    summary:
      fallbackShipped?.summary ??
      "Live in production and available across current plans.",
    tone: "shipped" as const,
    items: [],
  };

  return {
    roadmapStages: stages.filter((stage) => stage.id !== CHANGELOG_STAGE_ID),
    changelogStage,
  };
}

export function resolveRoadmapUpdatedAt(
  entries: NormalizedRoadmapEntry[],
  fallbackIso?: string
): Date {
  let latestMs = Number.NEGATIVE_INFINITY;
  for (const entry of entries) {
    if (entry.updatedAt) {
      const ms = entry.updatedAt.getTime();
      if (ms > latestMs) {
        latestMs = ms;
      }
    }
  }
  if (Number.isFinite(latestMs)) {
    return new Date(latestMs);
  }
  return fallbackIso ? new Date(fallbackIso) : new Date();
}
