import type { APIRoute } from "astro";
import { decodeSlug } from "emdash";
import { SITE } from "@/config";
import { getLocaleInfo } from "@/i18n/utils";
import { getPostBySlug, parseLocaleParam } from "@/lib/blog";
import { generateOgImageForPost } from "@/utils/generateOgImages";

export const prerender = false;

export const GET: APIRoute = async ({ params, site }) => {
  if (!SITE.dynamicOgImage) {
    return new Response(null, { status: 404, statusText: "Not found" });
  }

  const locale = parseLocaleParam(params.locale);
  const rawSlug = params.slug;
  const slug = rawSlug ? decodeSlug(rawSlug.replace(/\/+$/, "")) : "";

  if (!locale || !slug) {
    return new Response(null, { status: 404, statusText: "Not found" });
  }

  const { post, isPreview, error } = await getPostBySlug(
    locale,
    slug,
    site?.href ?? SITE.website
  );

  if (error) {
    return new Response(null, {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }

  if (!post) {
    return new Response(null, { status: 404, statusText: "Not found" });
  }

  const png = await generateOgImageForPost(post, locale, getLocaleInfo(locale));

  return new Response(png, {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": isPreview
        ? "no-store"
        : "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
};
