import type { APIRoute } from "astro";
import { SITE } from "@/config";
import { translateFor } from "@/i18n/utils";

export const prerender = true;

const abs = (path: string) => new URL(path, SITE.website).href;
const t = translateFor("en");

function buildLlmsTxt(): string {
  return `# ${SITE.siteName}

> ${t("site.desc")}

## Core Pages

- [Home](${abs("/")}): Product overview, workflow highlights, metrics, and customer proof.
- [Features](${abs("/features/")}): AI document intelligence, content generation, analytics, and Cloudflare Workers architecture.
- [Pricing](${abs("/pricing/")}): Transparent plans from Free to Business with 14-day money-back guarantee.
- [Pricing (Markdown)](${abs("/pricing.md")}): Machine-readable pricing tiers and plan comparison matrix.
- [Compare](${abs("/compare/")}): Side-by-side architecture and pricing comparisons.
- [About](${abs("/about/")}): Mission, architecture, and team background.
- [Contact](${abs("/contact/")}): Turnstile-protected contact form.

## Live Content (EmDash CMS)

- [Blog](${abs("/blog/")}): Engineering notes, guides, and localized articles.
- [Categories](${abs("/categories/")}): Articles organized by topic.
- [Product Roadmap](${abs("/roadmap/")}): What is currently in progress, up next, and exploring.
- [Request a Feature](${abs("/roadmap/request/")}): Submit a product or integration request.
- [Changelog](${abs("/changelog/")}): Recently shipped releases and platform upgrades.
- [Blog Sitemap](${abs("/sitemap-blog.xml")}): Dynamic XML sitemap of published localized posts.
- [RSS Feed](${abs("/rss.xml")}): Syndication feed for latest articles.

## Legal & Security

- [Privacy Policy](${abs("/legal/privacy/")})
- [Terms of Service](${abs("/legal/terms/")})
- [Cookie Policy](${abs("/legal/cookies/")})
- [Data Processing Addendum (DPA)](${abs("/legal/dpa/")})
- [Security](${abs("/legal/security/")})
- [GDPR](${abs("/legal/gdpr/")})
`;
}

export const GET: APIRoute = () =>
  new Response(buildLlmsTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
