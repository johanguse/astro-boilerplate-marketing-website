import { describe, expect, it } from "vitest";
import {
  applyBlogCacheHeaders,
  BLOG_PUBLIC_CACHE_CONTROL,
  buildBlogSitemapXml,
  canonicalHreflangAlternates,
  filterPostsByQuery,
  getRelatedBlogPosts,
  normalizeEmDashPost,
  paginateItems,
  parseLocaleParam,
  parsePageParam,
  visibleModDatetime,
} from "./blogHelpers";
import type { BlogPost } from "./blogTypes";

function makePost(overrides: Partial<BlogPost> = {}): BlogPost {
  return {
    id: "post-1",
    slug: "hello-world",
    locale: "en",
    title: "Hello World",
    description: "An intro post about Astro and EmDash.",
    content: [],
    author: "Johan Guse",
    pubDatetime: new Date("2026-12-01T12:00:00Z"),
    timezone: "UTC",
    featured: false,
    categories: [{ id: "c1", slug: "engineering", label: "Engineering" }],
    tags: [{ id: "t1", slug: "astro", label: "Astro" }],
    ...overrides,
  };
}

describe("blogHelpers", () => {
  it("parses locale route params strictly", () => {
    expect(parseLocaleParam(undefined)).toBe("en");
    expect(parseLocaleParam("es")).toBe("es");
    expect(parseLocaleParam("pt")).toBe("pt");
    expect(parseLocaleParam("en")).toBeNull();
    expect(parseLocaleParam("xx")).toBeNull();
  });

  it("parses page params and rejects page 1 or malformed values", () => {
    expect(parsePageParam(undefined)).toBe(1);
    expect(parsePageParam("2")).toBe(2);
    expect(parsePageParam("1")).toBeNull();
    expect(parsePageParam("0")).toBeNull();
    expect(parsePageParam("abc")).toBeNull();
  });

  it("paginates items with trailing-slash URLs", () => {
    const items = [1, 2, 3, 4, 5];
    const p1 = paginateItems(items, 1, 2, "/blog");
    expect(p1?.data).toEqual([1, 2]);
    expect(p1?.url.current).toBe("/blog/");
    expect(p1?.url.prev).toBeUndefined();
    expect(p1?.url.next).toBe("/blog/2/");

    const p2 = paginateItems(items, 2, 2, "/blog/");
    expect(p2?.data).toEqual([3, 4]);
    expect(p2?.url.prev).toBe("/blog/");
    expect(p2?.url.next).toBe("/blog/3/");

    expect(paginateItems(items, 4, 2, "/blog")).toBeNull();
  });

  it("scores related posts by category (+3) and tag (+1)", () => {
    const current = makePost();
    const sameCat = makePost({
      id: "p2",
      slug: "same-cat",
      tags: [],
    });
    const sameTag = makePost({
      id: "p3",
      slug: "same-tag",
      categories: [],
    });
    const unrelated = makePost({
      id: "p4",
      slug: "unrelated",
      categories: [],
      tags: [],
    });

    const related = getRelatedBlogPosts(current, [
      current,
      sameTag,
      unrelated,
      sameCat,
    ]);
    expect(related.map((p) => p.id)).toEqual(["p2", "p3"]);
  });

  it("normalizes EmDash posts and hides same-day modDatetime", () => {
    const normalized = normalizeEmDashPost(
      {
        id: "slug-1",
        data: {
          id: "ulid-1",
          slug: "edge-cms",
          title: "Edge CMS",
          description: "Live CMS at the edge",
          pub_datetime: "2026-12-01T10:00:00Z",
          mod_datetime: "2026-12-01T15:00:00Z",
          timezone: "UTC",
        },
      },
      "en"
    );
    expect(normalized.id).toBe("ulid-1");
    expect(visibleModDatetime(normalized)).toBeUndefined();

    const laterEdit = {
      ...normalized,
      modDatetime: new Date("2026-12-03T10:00:00Z"),
    };
    expect(visibleModDatetime(laterEdit)?.toISOString()).toBe(
      "2026-12-03T10:00:00.000Z"
    );
  });

  it("filters fallback search queries across title, description, and terms", () => {
    const posts = [
      makePost({ title: "Cloudflare Workers Guide", slug: "cf" }),
      makePost({ id: "p2", title: "Design Tokens", slug: "tokens" }),
    ];
    expect(filterPostsByQuery(posts, "cloudflare guide")).toHaveLength(1);
    expect(filterPostsByQuery(posts, "engineering")).toHaveLength(2);
    expect(filterPostsByQuery(posts, "   ")).toHaveLength(0);
  });

  it("canonicalizes hreflang alternates and builds valid XML sitemap", () => {
    const alts = canonicalHreflangAlternates([
      { hreflang: "en", href: "https://example.com/blog/post" },
      { hreflang: "xx", href: "https://example.com/xx/blog/post" },
      { hreflang: "x-default", href: "https://example.com/blog/post" },
    ]);
    expect(alts).toEqual([
      { hreflang: "en", href: "https://example.com/blog/post/" },
      { hreflang: "x-default", href: "https://example.com/blog/post/" },
    ]);

    const xml = buildBlogSitemapXml([
      {
        loc: "https://example.com/blog/post/",
        lastmod: new Date("2026-12-01T00:00:00Z"),
        alternates: alts,
      },
    ]);
    expect(xml).toContain("<loc>https://example.com/blog/post/</loc>");
    expect(xml).toContain('hreflang="x-default"');
  });

  it("sets cache headers for public vs preview/error responses", () => {
    const pub = new Headers();
    applyBlogCacheHeaders(pub);
    expect(pub.get("Cache-Control")).toBe(BLOG_PUBLIC_CACHE_CONTROL);

    const preview = new Headers();
    applyBlogCacheHeaders(preview, { isPreview: true });
    expect(preview.get("Cache-Control")).toBe("no-store");
  });
});
