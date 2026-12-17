import type { PortableTextBlock } from "@portabletext/types";
import type { ImageValue } from "emdash";
import { SITE } from "@/config";
import {
  DEFAULT_LOCALE,
  type LocaleKey,
  SUPPORTED_LOCALES,
} from "@/i18n/config";
import type {
  BlogMedia,
  BlogPagination,
  BlogPost,
  BlogSitemapUrl,
  BlogTerm,
} from "./blogTypes";

export function isSupportedLocale(value: string): value is LocaleKey {
  return (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

/**
 * Resolves the `[...locale]` Astro route param.
 * Returns `null` when an unsupported locale prefix was passed so callers can return 404.
 */
export function parseLocaleParam(param: string | undefined): LocaleKey | null {
  if (!param) return DEFAULT_LOCALE;
  if (param === DEFAULT_LOCALE) return null; // default locale is unprefixed
  return isSupportedLocale(param) ? param : null;
}

/**
 * Parses an optional `[...page]` route param into a 1-based positive integer.
 * Returns `null` for malformed params (e.g., "0", "-1", "abc", "1", "2/extra").
 */
export function parsePageParam(param: string | undefined): number | null {
  if (!param) return 1;
  if (!/^[1-9]\d*$/.test(param)) return null;
  const page = Number.parseInt(param, 10);
  if (page === 1) return null; // page 1 lives at the base URL without /1
  return page;
}

/**
 * Computes 1-based pagination metadata for a list of items.
 * Returns `null` when the requested page is out of range (except empty list on page 1).
 */
export function paginateItems<T>(
  items: T[],
  currentPage: number,
  pageSize: number,
  basePath: string
): BlogPagination<T> | null {
  if (currentPage < 1 || pageSize < 1) return null;

  const total = items.length;
  const lastPage = Math.max(1, Math.ceil(total / pageSize));

  if (currentPage > lastPage) return null;

  const start = total === 0 ? 0 : (currentPage - 1) * pageSize;
  const data = items.slice(start, start + pageSize);
  const end = total === 0 ? 0 : start + data.length - 1;

  const normalizedBase = basePath.endsWith("/")
    ? basePath.slice(0, -1)
    : basePath;
  const pageUrl = (pageNum: number) =>
    pageNum <= 1 ? `${normalizedBase}/` : `${normalizedBase}/${pageNum}/`;

  return {
    data,
    currentPage,
    lastPage,
    total,
    start,
    end,
    size: pageSize,
    url: {
      current: pageUrl(currentPage),
      prev: currentPage > 1 ? pageUrl(currentPage - 1) : undefined,
      next: currentPage < lastPage ? pageUrl(currentPage + 1) : undefined,
    },
  };
}

/**
 * Computes up to `limit` related posts in the same locale by taxonomy overlap
 * (shared category = +3, shared tag = +1), breaking ties by newest `pubDatetime`.
 */
export function getRelatedBlogPosts(
  currentPost: BlogPost,
  localePosts: BlogPost[],
  limit = 3
): BlogPost[] {
  const categorySlugs = new Set(currentPost.categories.map((c) => c.slug));
  const tagSlugs = new Set(currentPost.tags.map((t) => t.slug));

  return localePosts
    .filter(
      (candidate) =>
        candidate.id !== currentPost.id &&
        candidate.locale === currentPost.locale
    )
    .map((candidate) => {
      let score = 0;
      for (const cat of candidate.categories) {
        if (categorySlugs.has(cat.slug)) score += 3;
      }
      for (const tag of candidate.tags) {
        if (tagSlugs.has(tag.slug)) score += 1;
      }
      return { candidate, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return (
        b.candidate.pubDatetime.getTime() - a.candidate.pubDatetime.getTime()
      );
    })
    .slice(0, limit)
    .map(({ candidate }) => candidate);
}

/**
 * Resolves a stored media object or URL into an absolute HTTPS URL suitable for OG metadata.
 */
export function resolveMediaAbsoluteUrl(
  media: BlogMedia | undefined,
  siteOrigin: string | URL = SITE.website
): string | undefined {
  if (!media?.src) return undefined;
  try {
    return new URL(media.src, siteOrigin).href;
  } catch {
    return undefined;
  }
}

function parseDateValue(value: unknown): Date | undefined {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value;
  if (typeof value === "string" || typeof value === "number") {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return undefined;
}

function normalizeImageField(value: unknown): BlogMedia | undefined {
  if (!value) return undefined;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return undefined;
    if (trimmed.startsWith("{")) {
      try {
        return normalizeImageField(JSON.parse(trimmed));
      } catch {
        return undefined;
      }
    }
    return { src: trimmed };
  }
  if (typeof value === "object") {
    const img = value as Partial<ImageValue> & { url?: string };
    const src =
      img.src ||
      img.url ||
      (img.id ? `/_emdash/api/media/file/${img.id}` : undefined);
    if (!src) return undefined;
    return {
      id: img.id,
      src,
      alt: img.alt,
      width: img.width,
      height: img.height,
      mimeType: img.mimeType,
      value: img.id ? (img as ImageValue) : undefined,
    };
  }
  return undefined;
}

function normalizePortableText(value: unknown): PortableTextBlock[] {
  if (Array.isArray(value)) return value as PortableTextBlock[];
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed as PortableTextBlock[];
    } catch {
      return [];
    }
  }
  return [];
}

/**
 * Maps a raw EmDash `posts` entry + hydrated taxonomy terms into a strongly typed `BlogPost`.
 */
export function normalizeEmDashPost(
  raw: { id: string; data: Record<string, unknown> },
  locale: LocaleKey,
  terms: { categories?: BlogTerm[]; tags?: BlogTerm[] } = {}
): BlogPost {
  const data = raw.data ?? {};
  const slug =
    typeof data.slug === "string" && data.slug.trim()
      ? data.slug.trim()
      : raw.id;
  const title =
    typeof data.title === "string" && data.title.trim()
      ? data.title.trim()
      : slug;
  const description =
    typeof data.description === "string" ? data.description : "";
  const author =
    typeof data.author === "string" && data.author.trim()
      ? data.author.trim()
      : SITE.siteName;
  const pubDatetime =
    parseDateValue(data.pub_datetime) ??
    parseDateValue(data.published_at) ??
    parseDateValue(data.created_at) ??
    new Date();
  const modDatetime =
    parseDateValue(data.mod_datetime) ?? parseDateValue(data.updated_at);
  const timezone =
    typeof data.timezone === "string" && data.timezone.trim()
      ? data.timezone.trim()
      : SITE.timezone;
  const canonicalUrl =
    typeof data.canonical_url === "string" && data.canonical_url.trim()
      ? data.canonical_url.trim()
      : undefined;

  return {
    id: typeof data.id === "string" ? data.id : raw.id,
    slug,
    locale,
    title,
    description,
    content: normalizePortableText(data.content),
    featuredImage: normalizeImageField(data.featured_image),
    author,
    pubDatetime,
    modDatetime:
      modDatetime && modDatetime.getTime() > pubDatetime.getTime()
        ? modDatetime
        : undefined,
    timezone,
    featured: Boolean(data.featured),
    canonicalUrl,
    categories: terms.categories ?? [],
    tags: terms.tags ?? [],
  };
}

/** `YYYY-MM-DD` of the calendar day `date` falls on in `timeZone`. */
function calendarDayIn(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/**
 * The edit date a post page shows beside its publication date: `modDatetime`,
 * only when it falls on a later calendar day than `pubDatetime`.
 */
export function visibleModDatetime(
  post: Pick<BlogPost, "pubDatetime" | "modDatetime" | "timezone">
): Date | undefined {
  const { pubDatetime, modDatetime } = post;
  if (!modDatetime || modDatetime.getTime() <= pubDatetime.getTime()) {
    return undefined;
  }
  const timeZone = post.timezone || SITE.timezone;
  return calendarDayIn(modDatetime, timeZone) >
    calendarDayIn(pubDatetime, timeZone)
    ? modDatetime
    : undefined;
}

function lastChanged(post: BlogPost): Date {
  return post.modDatetime ?? post.pubDatetime;
}

export function newestChange(posts: BlogPost[]): Date | undefined {
  let newest: Date | undefined;
  for (const post of posts) {
    const changed = lastChanged(post);
    if (!newest || changed > newest) newest = changed;
  }
  return newest;
}

export function termLastmods(
  posts: BlogPost[],
  taxonomy: "categories" | "tags"
): Array<[slug: string, lastmod: Date]> {
  const bySlug = new Map<string, Date>();
  for (const post of posts) {
    const changed = lastChanged(post);
    for (const term of post[taxonomy]) {
      const seen = bySlug.get(term.slug);
      if (!seen || changed > seen) bySlug.set(term.slug, changed);
    }
  }
  return [...bySlug].sort(([a], [b]) => a.localeCompare(b));
}

function withTrailingSlash(href: string): string {
  const cut = href.search(/[?#]/);
  const path = cut === -1 ? href : href.slice(0, cut);
  return path.endsWith("/") ? href : `${path}/${href.slice(path.length)}`;
}

export function canonicalHreflangAlternates<
  T extends { hreflang: string; href: string },
>(alternates: T[]): T[] {
  return alternates
    .filter(
      (alt) => alt.hreflang === "x-default" || isSupportedLocale(alt.hreflang)
    )
    .map((alt) => ({ ...alt, href: withTrailingSlash(alt.href) }));
}

export function sortBlogPosts(posts: BlogPost[]): BlogPost[] {
  return [...posts].sort(
    (a, b) => b.pubDatetime.getTime() - a.pubDatetime.getTime()
  );
}

/**
 * Fallback substring search over published posts when FTS5 yields no rows or is unavailable.
 */
export function filterPostsByQuery(
  posts: BlogPost[],
  query: string
): BlogPost[] {
  const tokens = query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter((token) => token.length > 0);
  if (tokens.length === 0) return [];

  return posts.filter((post) => {
    const haystack = [
      post.title,
      post.description,
      post.author,
      ...post.categories.map((c) => c.label),
      ...post.tags.map((t) => t.label),
    ]
      .join(" ")
      .toLowerCase();
    return tokens.every((token) => haystack.includes(token));
  });
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function buildBlogSitemapXml(urls: BlogSitemapUrl[]): string {
  const entries = urls
    .map((entry) => {
      const lines = ["  <url>", `    <loc>${escapeXml(entry.loc)}</loc>`];
      if (entry.lastmod) {
        lines.push(`    <lastmod>${entry.lastmod.toISOString()}</lastmod>`);
      }
      if (entry.alternates && entry.alternates.length > 0) {
        for (const alt of entry.alternates) {
          lines.push(
            `    <xhtml:link rel="alternate" hreflang="${escapeXml(alt.hreflang)}" href="${escapeXml(alt.href)}" />`
          );
        }
      }
      lines.push("  </url>");
      return lines.join("\n");
    })
    .join("\n");

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">`,
    entries,
    "</urlset>",
    "",
  ].join("\n");
}

export const BLOG_PUBLIC_CACHE_CONTROL =
  "public, max-age=0, s-maxage=60, stale-while-revalidate=300";

export function applyBlogCacheHeaders(
  headers: Headers,
  options: { isPreview?: boolean; isError?: boolean } = {}
): void {
  if (options.isPreview || options.isError) {
    headers.set("Cache-Control", "no-store");
    return;
  }
  headers.set("Cache-Control", BLOG_PUBLIC_CACHE_CONTROL);
}
