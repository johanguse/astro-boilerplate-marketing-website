import type { APIRoute } from "astro";
import { SITE } from "@/config";
import {
  applyBlogCacheHeaders,
  buildBlogSitemapXml,
  buildLiveBlogSitemapUrls,
} from "@/lib/blog";

export const prerender = false;

export const GET: APIRoute = async ({ site }) => {
  const siteOrigin = site?.href ?? SITE.website;
  const { urls, error } = await buildLiveBlogSitemapUrls(siteOrigin);

  if (error) {
    return new Response("Blog sitemap temporarily unavailable.", {
      status: 503,
      headers: { "Cache-Control": "no-store", "Content-Type": "text/plain" },
    });
  }

  const xml = buildBlogSitemapXml(urls);
  const headers = new Headers({
    "Content-Type": "application/xml; charset=utf-8",
  });
  applyBlogCacheHeaders(headers);

  return new Response(xml, { status: 200, headers });
};
