import { bindings, defineConfig } from "cf/config";

/**
 * Cloudflare Workers configuration using the `cf` CLI.
 * Create the EmDash D1 database and R2 media bucket once before deploying:
 *   npx cf d1 create astro-boilerplate-blog-db
 *   npx cf r2 bucket create astro-boilerplate-blog-media
 * @see https://developers.cloudflare.com/workers/configuration/secrets/
 */

export default defineConfig({
  worker: {
    name: "astro-boilerplate-marketing-website",
    compatibilityDate: "2026-02-28",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "@astrojs/cloudflare/entrypoints/server",
    domains: ["cfstack.fans", "www.cfstack.fans"],
    placement: {
      mode: "smart",
    },
    observability: {
      enabled: true,
    },
    env: {
      ASSETS: bindings.assets(),
      SESSION: bindings.kv({ id: "ad6a54c933a44c889470733e67888661" }),
      DB: bindings.d1({
        id: "261b495c-5b13-430c-aa39-5d55f9ac52e6",
        name: "astro-boilerplate-blog-db",
      }),
      MEDIA: bindings.r2({ name: "astro-boilerplate-blog-media" }),
      EMAIL: bindings.sendEmail(),
    },
  },
});
