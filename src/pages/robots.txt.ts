import type { APIRoute } from "astro";

export const prerender = true;

const getRobotsTxt = (
  sitemapIndexURL: URL,
  blogSitemapURL: URL
) => `User-agent: *
Allow: /
Disallow: /_emdash/

Sitemap: ${sitemapIndexURL.href}
Sitemap: ${blogSitemapURL.href}
`;

export const GET: APIRoute = ({ site }) => {
  const sitemapIndexURL = new URL("sitemap-index.xml", site);
  const blogSitemapURL = new URL("sitemap-blog.xml", site);
  return new Response(getRobotsTxt(sitemapIndexURL, blogSitemapURL), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
