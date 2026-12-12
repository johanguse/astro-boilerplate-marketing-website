import { describe, expect, it } from "vitest";
import {
  groupRoadmapEntries,
  normalizeEmDashRoadmapEntry,
  resolveRoadmapUpdatedAt,
  splitRoadmapAndChangelog,
} from "./roadmapHelpers";

describe("roadmapHelpers", () => {
  it("normalizes valid entries and rejects invalid stages or unsafe hrefs", () => {
    const valid = normalizeEmDashRoadmapEntry({
      id: "r1",
      data: {
        title: "EmDash CMS",
        stage: "shipped",
        area: "CMS & Content",
        description: "Embedded CMS on Cloudflare D1.",
        sort_order: 10,
        link_url: "/blog/",
        link_label: "Read blog",
        shipped_at: "2026-12-11T00:00:00Z",
      },
    });
    expect(valid).not.toBeNull();
    expect(valid?.item.shippedAt).toBe("2026-12-11");
    expect(valid?.item.href).toBe("/blog/");

    const badHref = normalizeEmDashRoadmapEntry({
      id: "r2",
      data: {
        title: "Unsafe Link",
        stage: "exploring",
        area: "Unknown Area",
        description: "Fallback area and drop javascript: link.",
        link_url: "javascript:alert(1)",
      },
    });
    expect(badHref?.item.area).toBe("Platform");
    expect(badHref?.item.href).toBeUndefined();

    const invalidStage = normalizeEmDashRoadmapEntry({
      id: "r3",
      data: {
        title: "Invalid",
        stage: "archived",
        description: "Not a valid stage",
      },
    });
    expect(invalidStage).toBeNull();
  });

  it("groups and splits roadmap stages vs shipped changelog sorted newest first", () => {
    const entries = [
      normalizeEmDashRoadmapEntry({
        id: "1",
        data: {
          title: "Older Release",
          stage: "shipped",
          area: "Platform",
          description: "Earlier shipped work",
          shipped_at: "2026-11-01T00:00:00Z",
        },
      }),
      normalizeEmDashRoadmapEntry({
        id: "2",
        data: {
          title: "Newer Release",
          stage: "shipped",
          area: "Platform",
          description: "Latest shipped work",
          shipped_at: "2026-12-11T00:00:00Z",
        },
      }),
      normalizeEmDashRoadmapEntry({
        id: "3",
        data: {
          title: "Active Feature",
          stage: "in-progress",
          area: "Security",
          description: "Currently building",
        },
      }),
    ].filter((e): e is NonNullable<typeof e> => e !== null);

    const grouped = groupRoadmapEntries(entries);
    const { roadmapStages, changelogStage } = splitRoadmapAndChangelog(grouped);

    expect(roadmapStages.map((s) => s.id)).not.toContain("shipped");
    expect(changelogStage.items.map((i) => i.title)).toEqual([
      "Newer Release",
      "Older Release",
    ]);
    expect(resolveRoadmapUpdatedAt(entries).toISOString().slice(0, 10)).toBe(
      "2026-12-11"
    );
  });
});
