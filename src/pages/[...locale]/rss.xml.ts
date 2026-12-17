import rss from "@astrojs/rss";
import type { APIRoute } from "astro";
import { SITE } from "@/config";
import { getRelativeLocalePath, translateFor } from "@/i18n/utils";
import {
  applyBlogCacheHeaders,
  blogPostPath,
  getPublishedPosts,
  parseLocaleParam,
} from "@/lib/blog";

export const prerender = false;

export const GET: APIRoute = async ({ params, site }) => {
  const locale = parseLocaleParam(params.locale);
  if (!locale) {
    return new Response("Not found", { status: 404 });
  }

  const { posts, error } = await getPublishedPosts(locale);
  if (error) {
    return new Response("RSS feed temporarily unavailable.", {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const t = translateFor(locale);
  const siteOrigin = site?.href ?? SITE.website;

  const response = await rss({
    title: t("site.title"),
    description: t("site.desc"),
    site: new URL(getRelativeLocalePath(locale), siteOrigin).href,
    items: posts.map((post) => ({
      link: blogPostPath(locale, post.slug),
      title: post.title,
      description: post.description,
      pubDate: post.pubDatetime,
      categories: [
        ...post.categories.map((c) => c.label),
        ...post.tags.map((tag) => tag.label),
      ],
    })),
  });

  const headers = new Headers(response.headers);
  applyBlogCacheHeaders(headers);
  return new Response(response.body, {
    status: response.status,
    headers,
  });
};
