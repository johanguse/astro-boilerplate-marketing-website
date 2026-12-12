import {
  type CacheHint,
  getAllTermsForEntries,
  getEmDashCollection,
  getEmDashEntry,
  getEntriesByTerm,
  getEntryTerms,
  getHreflangAlternates,
  getTaxonomyTermsWithCacheHint,
  getTerm,
  getTranslations,
  type HreflangAlternate,
  search,
  type TaxonomyTerm,
} from "emdash";
import { SITE } from "@/config";
import {
  DEFAULT_LOCALE,
  type LocaleKey,
  SUPPORTED_LOCALES,
} from "@/i18n/config";
import { getRelativeLocalePath } from "@/i18n/utils";
import {
  applyBlogCacheHeaders,
  BLOG_PUBLIC_CACHE_CONTROL,
  buildBlogSitemapXml,
  canonicalHreflangAlternates,
  filterPostsByQuery,
  getRelatedBlogPosts,
  isSupportedLocale,
  newestChange,
  normalizeEmDashPost,
  paginateItems,
  parseLocaleParam,
  parsePageParam,
  resolveMediaAbsoluteUrl,
  sortBlogPosts,
  termLastmods,
} from "./blogHelpers";
import type {
  BlogPost,
  BlogSearchHit,
  BlogSitemapUrl,
  BlogTerm,
  BlogTranslationLink,
} from "./blogTypes";

export type {
  BlogMedia,
  BlogPagination,
  BlogPost,
  BlogSearchHit,
  BlogSitemapUrl,
  BlogTerm,
  BlogTranslationLink,
} from "./blogTypes";
export {
  applyBlogCacheHeaders,
  BLOG_PUBLIC_CACHE_CONTROL,
  buildBlogSitemapXml,
  filterPostsByQuery,
  getRelatedBlogPosts,
  isSupportedLocale,
  normalizeEmDashPost,
  paginateItems,
  parseLocaleParam,
  parsePageParam,
  resolveMediaAbsoluteUrl,
  sortBlogPosts,
};

export const CATEGORY_TAXONOMY = "category";
export const TAG_TAXONOMY = "tag";

function mapTerm(term: TaxonomyTerm): BlogTerm {
  return {
    id: term.id,
    slug: term.slug,
    label: term.label,
    description: term.description,
    count: term.count,
  };
}

function flattenTerms(terms: TaxonomyTerm[]): BlogTerm[] {
  const result: BlogTerm[] = [];
  for (const term of terms) {
    result.push(mapTerm(term));
    if (term.children?.length) {
      result.push(...flattenTerms(term.children));
    }
  }
  return result;
}

/**
 * EmDash's live loader sets `entry.id` to the slug, whereas term and translation
 * lookups expect the entry's database ULID (`data.id`).
 */
function entryDbId(entry: { id: string; data?: unknown }): string {
  const id = (entry.data as { id?: unknown } | undefined)?.id;
  return typeof id === "string" && id ? id : entry.id;
}

export function blogPostPath(locale: LocaleKey, slug: string): string {
  return getRelativeLocalePath(locale, `/blog/${slug}/`);
}

export async function getPublishedPosts(locale: LocaleKey): Promise<{
  posts: BlogPost[];
  cacheHint?: CacheHint;
  error?: Error;
}> {
  const { entries, cacheHint, error } = await getEmDashCollection("posts", {
    status: "published",
    locale,
    orderBy: { published_at: "desc" },
  });

  if (error) {
    return { posts: [], error };
  }

  const entryIds = entries.map(entryDbId);
  const termsMap =
    entryIds.length > 0
      ? await getAllTermsForEntries("posts", entryIds, { locale })
      : new Map<string, Record<string, TaxonomyTerm[]>>();

  const posts = sortBlogPosts(
    entries.map((entry) => {
      const entryTerms = termsMap.get(entryDbId(entry)) ?? {};
      return normalizeEmDashPost(
        {
          id: entry.id,
          data: entry.data as unknown as Record<string, unknown>,
        },
        locale,
        {
          categories: (entryTerms[CATEGORY_TAXONOMY] ?? []).map(mapTerm),
          tags: (entryTerms[TAG_TAXONOMY] ?? []).map(mapTerm),
        }
      );
    })
  );

  return { posts, cacheHint };
}

export async function getPostBySlug(
  locale: LocaleKey,
  slug: string,
  siteOrigin: string = SITE.website
): Promise<{
  post: BlogPost | null;
  translations: BlogTranslationLink[];
  hreflangAlternates: HreflangAlternate[];
  isPreview: boolean;
  cacheHint?: CacheHint;
  error?: Error;
}> {
  const { entry, isPreview, fallbackLocale, cacheHint, error } =
    await getEmDashEntry("posts", slug, { locale });

  if (error) {
    return {
      post: null,
      translations: [],
      hreflangAlternates: [],
      isPreview: false,
      error,
    };
  }

  if (!entry || fallbackLocale) {
    return {
      post: null,
      translations: [],
      hreflangAlternates: [],
      isPreview: false,
      cacheHint,
    };
  }

  const rawData = entry.data as unknown as Record<string, unknown>;
  if (
    typeof rawData.locale === "string" &&
    rawData.locale.length > 0 &&
    rawData.locale !== locale
  ) {
    return {
      post: null,
      translations: [],
      hreflangAlternates: [],
      isPreview: false,
      cacheHint,
    };
  }

  const [categoryTerms, tagTerms, translationsResult, alternates] =
    await Promise.all([
      getEntryTerms("posts", entryDbId(entry), CATEGORY_TAXONOMY, { locale }),
      getEntryTerms("posts", entryDbId(entry), TAG_TAXONOMY, { locale }),
      getTranslations("posts", entryDbId(entry)),
      getHreflangAlternates("posts", entryDbId(entry), {
        siteUrl: siteOrigin.replace(/\/$/, ""),
      }),
    ]);

  const post = normalizeEmDashPost({ id: entry.id, data: rawData }, locale, {
    categories: categoryTerms.map(mapTerm),
    tags: tagTerms.map(mapTerm),
  });

  const translations: BlogTranslationLink[] = (
    translationsResult.translations ?? []
  )
    .filter(
      (item) =>
        item.status === "published" &&
        item.slug &&
        isSupportedLocale(item.locale)
    )
    .map((item) => ({
      locale: item.locale as LocaleKey,
      slug: item.slug as string,
      href: blogPostPath(item.locale as LocaleKey, item.slug as string),
    }));

  return {
    post,
    translations,
    hreflangAlternates: canonicalHreflangAlternates(alternates),
    isPreview,
    cacheHint,
  };
}

export async function getLocaleTerms(
  taxonomy: typeof CATEGORY_TAXONOMY | typeof TAG_TAXONOMY,
  locale: LocaleKey
): Promise<{ terms: BlogTerm[]; cacheHint?: CacheHint }> {
  const { data, cacheHint } = await getTaxonomyTermsWithCacheHint(taxonomy, {
    locale,
    includeCounts: true,
  });

  const flat = flattenTerms(data)
    .filter((term) => (term.count ?? 0) > 0)
    .sort((a, b) => a.label.localeCompare(b.label, locale));

  return { terms: flat, cacheHint };
}

export async function getPostsByTaxonomyTerm(
  taxonomy: typeof CATEGORY_TAXONOMY | typeof TAG_TAXONOMY,
  termSlug: string,
  locale: LocaleKey
): Promise<{
  term: BlogTerm | null;
  posts: BlogPost[];
  error?: Error;
}> {
  const termRow = await getTerm(taxonomy, termSlug, {
    locale,
    includeCounts: false,
  });
  if (!termRow) {
    return { term: null, posts: [] };
  }

  const rawEntries = await getEntriesByTerm("posts", taxonomy, termRow.slug, {
    locale,
  });

  const entryIds = rawEntries.map(entryDbId);
  const termsMap =
    entryIds.length > 0
      ? await getAllTermsForEntries("posts", entryIds, { locale })
      : new Map<string, Record<string, TaxonomyTerm[]>>();

  const posts = sortBlogPosts(
    rawEntries
      .filter((entry) => {
        const entryLocale = entry.data?.locale;
        return !entryLocale || entryLocale === locale;
      })
      .map((entry) => {
        const entryTerms = termsMap.get(entryDbId(entry)) ?? {};
        return normalizeEmDashPost({ id: entry.id, data: entry.data }, locale, {
          categories: (entryTerms[CATEGORY_TAXONOMY] ?? []).map(mapTerm),
          tags: (entryTerms[TAG_TAXONOMY] ?? []).map(mapTerm),
        });
      })
  );

  return { term: mapTerm(termRow), posts };
}

export async function searchPublishedPosts(
  locale: LocaleKey,
  query: string
): Promise<{ hits: BlogSearchHit[]; error?: Error }> {
  const trimmed = query.trim();
  if (!trimmed) return { hits: [] };

  const { posts, error } = await getPublishedPosts(locale);
  if (error) return { hits: [], error };

  const byId = new Map(posts.map((post) => [post.id, post]));

  try {
    const response = await search(trimmed, {
      collections: ["posts"],
      status: "published",
      locale,
      limit: 30,
    });

    const ftsHits: BlogSearchHit[] = [];
    for (const item of response.items) {
      const post = byId.get(item.id);
      if (post) {
        ftsHits.push({ post, snippetHtml: item.snippet });
      }
    }

    if (ftsHits.length > 0) {
      return { hits: ftsHits };
    }
  } catch {
    // Fall back to in-memory filter if FTS5 index is unavailable or query syntax is invalid.
  }

  const fallback = filterPostsByQuery(posts, trimmed).map((post) => ({ post }));
  return { hits: fallback };
}

export async function buildLiveBlogSitemapUrls(
  siteOrigin: string = SITE.website
): Promise<{ urls: BlogSitemapUrl[]; error?: Error }> {
  const origin = siteOrigin.replace(/\/$/, "");
  const urls: BlogSitemapUrl[] = [];

  for (const locale of SUPPORTED_LOCALES) {
    const { posts, error } = await getPublishedPosts(locale);
    if (error) return { urls: [], error };
    if (posts.length === 0) continue;

    const blogIndexUrl = new URL(
      getRelativeLocalePath(locale, "/blog/"),
      origin
    ).href;
    urls.push({ loc: blogIndexUrl, lastmod: newestChange(posts) });

    const alternatesList = await Promise.all(
      posts.map((post) =>
        getHreflangAlternates("posts", post.id, { siteUrl: origin }).catch(
          () => [] as HreflangAlternate[]
        )
      )
    );

    for (let i = 0; i < posts.length; i += 1) {
      const post = posts[i];
      const postUrl = new URL(blogPostPath(locale, post.slug), origin).href;
      const alternates = canonicalHreflangAlternates(alternatesList[i]);
      urls.push({
        loc: postUrl,
        lastmod: post.modDatetime ?? post.pubDatetime,
        alternates: alternates.length > 1 ? alternates : undefined,
      });
    }

    for (const taxonomy of ["categories", "tags"] as const) {
      for (const [slug, lastmod] of termLastmods(posts, taxonomy)) {
        urls.push({
          loc: new URL(
            getRelativeLocalePath(locale, `/${taxonomy}/${slug}/`),
            origin
          ).href,
          lastmod,
        });
      }
    }
  }

  return { urls };
}

export function setAstroRouteCache(
  astro: { cache?: { set?: (opts: Record<string, unknown>) => void } },
  cacheHint?: CacheHint,
  isPreview = false
): void {
  if (isPreview || !astro.cache?.set) return;
  astro.cache.set({
    maxAge: 60,
    swr: 300,
    ...(cacheHint?.tags?.length ? { tags: cacheHint.tags } : {}),
    ...(cacheHint?.lastModified
      ? { lastModified: cacheHint.lastModified }
      : {}),
  });
}

export function getDefaultLocale(): LocaleKey {
  return DEFAULT_LOCALE;
}
