import cloudflare from "@astrojs/cloudflare";
import { cacheCloudflare } from "@astrojs/cloudflare/cache";
import { unified } from "@astrojs/markdown-remark";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, envField } from "astro/config";
import remarkCollapse from "remark-collapse";
import remarkToc from "remark-toc";
import { SITE } from "./src/config";
import {
  DEFAULT_LOCALE,
  LOCALES_TO_LANG,
  SUPPORTED_LOCALES,
} from "./src/i18n/config";

const isTest = process.env.VITEST === "true";
// Since @astrojs/cloudflare v15, `astro dev` runs in the real Workers runtime (workerd).
const useCloudflare = !isTest;

export default defineConfig({
  output: "server",
  adapter: useCloudflare
    ? cloudflare({
        // On-demand routes run in workerd. Prerendered routes (OG images via
        // satori/resvg, RSS, blog pages) render at build time in Node.
        prerenderEnvironment: "node",
      })
    : undefined,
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
      filter: (page) => SITE.showArchives || !page.endsWith("/archives"),
      i18n: {
        defaultLocale: DEFAULT_LOCALE,
        locales: LOCALES_TO_LANG,
      },
    }),
    react(),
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
      // For more themes, visit https://shiki.style/themes
      themes: { light: "min-light", dark: "night-owl" },
      wrap: true,
    },
  },
  vite: {
    plugins: [tailwindcss() as any],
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
    service: {
      entrypoint: "astro/assets/services/compile",
    },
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
