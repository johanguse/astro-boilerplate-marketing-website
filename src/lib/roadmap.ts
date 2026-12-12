import { type CacheHint, getEmDashCollection } from "emdash";
import {
  CHANGELOG_STAGE_ID,
  type RoadmapItem,
  type RoadmapStage,
} from "@/data/roadmap";
import {
  groupRoadmapEntries,
  type NormalizedRoadmapEntry,
  normalizeEmDashRoadmapEntry,
  resolveRoadmapUpdatedAt,
  splitRoadmapAndChangelog,
} from "./roadmapHelpers";

export interface PublishedRoadmapResult {
  stages: RoadmapStage[];
  shippedCount: number;
  updatedAt: Date;
  cacheHint?: CacheHint;
  isUnavailable: boolean;
}

export interface PublishedChangelogResult {
  stage: RoadmapStage;
  items: RoadmapItem[];
  updatedAt: Date;
  cacheHint?: CacheHint;
  isUnavailable: boolean;
}

interface RoadmapCollectionSnapshot {
  entries: NormalizedRoadmapEntry[];
  cacheHint?: CacheHint;
  isUnavailable: boolean;
}

async function fetchPublishedRoadmapEntries(): Promise<RoadmapCollectionSnapshot> {
  try {
    const { entries, cacheHint, error } = await getEmDashCollection("roadmap", {
      status: "published",
      locale: "en",
      limit: 200,
    });

    if (error) {
      return { entries: [], isUnavailable: true };
    }

    const normalized: NormalizedRoadmapEntry[] = [];
    for (const entry of entries) {
      const parsed = normalizeEmDashRoadmapEntry({
        id: entry.id,
        data: entry.data as unknown as Record<string, unknown>,
      });
      if (parsed) {
        normalized.push(parsed);
      }
    }

    if (normalized.length === 0) {
      return { entries: [], cacheHint, isUnavailable: true };
    }

    return { entries: normalized, cacheHint, isUnavailable: false };
  } catch {
    return { entries: [], isUnavailable: true };
  }
}

export async function getPublishedRoadmap(): Promise<PublishedRoadmapResult> {
  const { entries, cacheHint, isUnavailable } =
    await fetchPublishedRoadmapEntries();

  if (isUnavailable) {
    const { roadmapStages } = splitRoadmapAndChangelog(groupRoadmapEntries([]));
    return {
      stages: roadmapStages,
      shippedCount: 0,
      updatedAt: new Date(),
      isUnavailable: true,
    };
  }

  const allStages = groupRoadmapEntries(entries);
  const { roadmapStages, changelogStage } = splitRoadmapAndChangelog(allStages);
  const roadmapEntries = entries.filter(
    (entry) => entry.stage !== CHANGELOG_STAGE_ID
  );

  return {
    stages: roadmapStages,
    shippedCount: changelogStage.items.length,
    updatedAt: resolveRoadmapUpdatedAt(
      roadmapEntries.length > 0 ? roadmapEntries : entries
    ),
    cacheHint,
    isUnavailable: false,
  };
}

export async function getPublishedChangelog(): Promise<PublishedChangelogResult> {
  const { entries, cacheHint, isUnavailable } =
    await fetchPublishedRoadmapEntries();

  if (isUnavailable) {
    const { changelogStage } = splitRoadmapAndChangelog(
      groupRoadmapEntries([])
    );
    return {
      stage: changelogStage,
      items: [],
      updatedAt: new Date(),
      isUnavailable: true,
    };
  }

  const allStages = groupRoadmapEntries(entries);
  const { changelogStage } = splitRoadmapAndChangelog(allStages);
  const shippedEntries = entries.filter(
    (entry) => entry.stage === CHANGELOG_STAGE_ID
  );

  return {
    stage: changelogStage,
    items: changelogStage.items,
    updatedAt: resolveRoadmapUpdatedAt(
      shippedEntries.length > 0 ? shippedEntries : entries
    ),
    cacheHint,
    isUnavailable: false,
  };
}
