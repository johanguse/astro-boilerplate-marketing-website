import cloudflare from "@astrojs/cloudflare";
import { cacheCloudflare } from "@astrojs/cloudflare/cache";
import { unified } from "@astrojs/markdown-remark";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import { access, d1, r2 } from "@emdash-cms/cloudflare";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, envField } from "astro/config";
import emdash from "emdash/astro";
import remarkCollapse from "remark-collapse";
import remarkToc from "remark-toc";
import { SITE } from "./src/config";
import {
  DEFAULT_LOCALE,
  LOCALES_TO_LANG,
  SUPPORTED_LOCALES,
} from "./src/i18n/config";
import { cloudflareEmailPlugin } from "./src/lib/cloudflareEmailPlugin";

const isTest = process.env.VITEST === "true";
// With @astrojs/cloudflare v15, `astro dev`, `astro preview`, and `astro build`
// all run in the real Cloudflare Workers runtime (`workerd`) using the D1 and R2
// bindings declared in `cloudflare.config.ts`.
const useCloudflare = !isTest;

export default defineConfig({
  output: "server",
  adapter: useCloudflare ? cloudflare({ imageService: "compile" }) : undefined,
  site: SITE.website,
  i18n: {
    locales: SUPPORTED_LOCALES,
    defaultLocale: DEFAULT_LOCALE,
    routing: {
      prefixDefaultLocale: false,
    },
  },
  cache: {
    provider: cacheCloudflare(),
  },
  session: {
    driver: { entrypoint: "unstorage/drivers/null" },
  },
  integrations: [
    sitemap({
      filter: (page) =>
        (SITE.showArchives || !page.endsWith("/archives")) &&
        !/\/design-system\/?$/.test(page) &&
        !page.includes("/_emdash"),
      customPages: [
        new URL("roadmap/", SITE.website).href,
        new URL("changelog/", SITE.website).href,
      ],
      customSitemaps: [new URL("sitemap-blog.xml", SITE.website).href],
      i18n: {
        defaultLocale: DEFAULT_LOCALE,
        locales: LOCALES_TO_LANG,
      },
    }),
    react(),
    ...(isTest
      ? []
      : [
          emdash({
            database: d1({ binding: "DB", session: "auto" }),
            storage: r2({
              binding: "MEDIA",
              ...(process.env.EMDASH_MEDIA_PUBLIC_URL
                ? { publicUrl: process.env.EMDASH_MEDIA_PUBLIC_URL }
                : {}),
            }),
            ...(process.env.CF_ACCESS_TEAM_DOMAIN
              ? {
                  auth: access({
                    teamDomain: process.env.CF_ACCESS_TEAM_DOMAIN,
                    audienceEnvVar: "CF_ACCESS_AUDIENCE",
                    autoProvision: true,
                    defaultRole: 40,
                  }),
                }
              : {}),
            plugins: [
              cloudflareEmailPlugin({
                fromAddress:
                  process.env.EMDASH_EMAIL_FROM ||
                  "welcome@notification.cfstack.fans",
                fromName: SITE.siteName,
              }),
            ],
            siteUrl: SITE.website.replace(/\/$/, ""),
          }),
        ]),
  ],
  markdown: {
    processor: unified({
      remarkPlugins: [
        [
          remarkToc,
          {
            heading:
              "(table[ -]of[ -])?contents?|toc|محتويات|المحتويات|جدول المحتويات",
          },
        ],
        [remarkCollapse, { test: "Table of contents" }],
      ],
    }),
    shikiConfig: {
      themes: { light: "min-light", dark: "night-owl" },
      wrap: true,
    },
  },
  vite: {
    plugins: [tailwindcss() as never],
    resolve: {
      dedupe: ["react", "react-dom"],
    },
    optimizeDeps: {
      include: ["react", "react-dom"],
    },
    ssr: {
      external: [
        "node:fs",
        "node:path",
        "node:url",
        "node:fs/promises",
        "fs",
        "path",
        "url",
        "module",
      ],
    },
  },
  image: {
    responsiveStyles: true,
    layout: "constrained",
  },
  env: {
    schema: {
      PUBLIC_GTM_ID: envField.string({
        access: "public",
        context: "client",
        optional: true,
      }),
      PUBLIC_GOOGLE_SITE_VERIFICATION: envField.string({
        access: "public",
        context: "client",
        optional: true,
      }),
      PUBLIC_POSTHOG_KEY: envField.string({
        access: "public",
        context: "client",
        optional: true,
      }),
      PUBLIC_POSTHOG_HOST: envField.string({
        access: "public",
        context: "client",
        optional: true,
        default: "https://us.i.posthog.com",
      }),
      TURNSTILE_SITE_KEY: envField.string({
        access: "public",
        context: "client",
        optional: true,
      }),
      TURNSTILE_SECRET_KEY: envField.string({
        access: "secret",
        context: "server",
        optional: true,
      }),
    },
  },
});
