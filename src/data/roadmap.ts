/**
 * Public product roadmap & changelog stage metadata.
 *
 * Entries themselves live in the EmDash `roadmap` collection and are read at
 * request time by `src/lib/roadmap.ts`. See `docs/EMDASH_SETUP.md`.
 */

export type RoadmapStageId =
  | "in-progress"
  | "up-next"
  | "exploring"
  | "shipped"
  | "not-planned";

export const CHANGELOG_STAGE_ID = "shipped" as const;

export type RoadmapArea =
  | "Platform"
  | "AI & Workflows"
  | "CMS & Content"
  | "Billing & Auth"
  | "Performance"
  | "Integrations"
  | "Security"
  | "Scope";

export interface RoadmapItem {
  title: string;
  area: RoadmapArea;
  description: string;
  href?: string;
  linkLabel?: string;
  shippedAt?: string;
}

export interface RoadmapStageMeta {
  id: RoadmapStageId;
  label: string;
  summary: string;
  tone: "active" | "next" | "later" | "shipped" | "declined";
}

export interface RoadmapStage extends RoadmapStageMeta {
  items: RoadmapItem[];
}

export const ROADMAP_STAGES: readonly RoadmapStageMeta[] = [
  {
    id: "in-progress",
    label: "In Progress",
    summary:
      "Actively in engineering or final review for upcoming production releases.",
    tone: "active",
  },
  {
    id: "up-next",
    label: "Up Next",
    summary:
      "Scoped and prioritized next after the current release wave wraps up.",
    tone: "next",
  },
  {
    id: "exploring",
    label: "Exploring",
    summary:
      "Longer-term ideas we are validating with teams before committing to a build window.",
    tone: "later",
  },
  {
    id: "shipped",
    label: "Recently Shipped",
    summary: "Live in production and available across current plans.",
    tone: "shipped",
  },
  {
    id: "not-planned",
    label: "Not Planned",
    summary:
      "Things we are intentionally leaving out so the platform stays fast and focused.",
    tone: "declined",
  },
];
