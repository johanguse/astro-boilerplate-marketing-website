# EmDash CMS Setup & Editorial Guide

The blog, product roadmap (`/roadmap/`), and changelog (`/changelog/`) are powered by **EmDash** (`emdash` + `@emdash-cms/cloudflare`) embedded directly inside this Astro 7 Cloudflare Worker, backed by Cloudflare **D1** (content & taxonomies) and a dedicated Cloudflare **R2** bucket (uploaded media).

Publishing, editing, translating, uploading images, or updating roadmap/changelog items happens at `/_emdash/admin/` with **no site rebuild or redeploy required**.

---

## Architecture

| Layer               | Local Dev (`bun run dev`)                                                                                              | Cloudflare Production (`cloudflare.config.ts`)                                |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| **Runtime**         | Real Cloudflare Workers runtime (`workerd`) via `@astrojs/cloudflare` v15                                              | Cloudflare Workers (`workerd`)                                                |
| **Database**        | Local D1 emulation (`DB` binding via Miniflare)                                                                        | D1 binding `DB` (`astro-boilerplate-blog-db`)                                 |
| **Media / Images**  | Local R2 emulation (`MEDIA` binding via Miniflare)                                                                     | R2 bucket binding `MEDIA` (`astro-boilerplate-blog-media`)                    |
| **Content loader**  | `src/live.config.ts` (`emdashLoader()`)                                                                                | `src/live.config.ts` (`emdashLoader()`)                                       |
| **Auth**            | EmDash built-in passkey/session auth                                                                                   | EmDash auth + optional Cloudflare Access SSO on `/_emdash/*`                  |
| **SEO & Discovery** | SSR `/blog`, `/categories`, `/tags`, `/archives`, `/rss.xml`, `/search`, `/sitemap-blog.xml`, `/roadmap`, `/changelog` | Same SSR routes with edge caching (`s-maxage=60, stale-while-revalidate=300`) |

---

## 1. Local Development Setup

1. Install dependencies:

   ```bash
   bun install
   ```
2. Start the dev server (runs in `workerd` with automatic local D1 + R2 emulation from `cloudflare.config.ts`, and auto-seeds `seed/blog-seed.json` via `virtual:emdash/seed`):

   ```bash
   bun run dev
   ```
3. Browse:
   - `http://localhost:4321/blog/` — EmDash-backed blog
   - `http://localhost:4321/roadmap/` — Live product roadmap
   - `http://localhost:4321/changelog/` — Live shipped changelog
   - `http://localhost:4321/_emdash/admin/` — First-run admin setup & editor

> Because `@astrojs/cloudflare` v15 runs `astro dev` inside the real `workerd` runtime, local D1 and R2 match production behavior without switching adapters. You can also run `bun run blog:seed` to validate `seed/blog-seed.json` against a standalone SQLite database.

---

## 2. Cloudflare Production Provisioning (One-Time)

### Step A — Create the D1 database and R2 media bucket

```bash
npx cf d1 create astro-boilerplate-blog-db
npx cf r2 bucket create astro-boilerplate-blog-media
```

Update the names inside `cloudflare.config.ts` if you rename the database or bucket:

```ts
env: {
  ASSETS: bindings.assets(),
  DB: bindings.d1({ name: "astro-boilerplate-blog-db" }),
  MEDIA: bindings.r2({ name: "astro-boilerplate-blog-media" }),
}
```

### Step B — Attach a public custom domain to R2 (Recommended)

Serving images from a custom R2 domain (for example `https://images.your-domain.com`) avoids Worker invocations on image reads and lets Cloudflare's CDN cache media directly:

1. In the Cloudflare Dashboard → **R2** → `astro-boilerplate-blog-media` → **Settings** → **Public Access** → **Custom Domains**, add `images.your-domain.com`.
2. Set `EMDASH_MEDIA_PUBLIC_URL=https://images.your-domain.com` as a repository variable for GitHub Actions builds (and in `.env` if building locally for production).

### Step C — Protect `/_emdash/*` with Cloudflare Access

1. In Cloudflare Zero Trust → **Access** → **Applications** → **Self-hosted**, create an application protecting `your-domain.com/_emdash`.
2. _(Optional native Access SSO)_ To automatically sign editors into EmDash via Cloudflare Access headers:
   - Set `CF_ACCESS_TEAM_DOMAIN` at build time (e.g., `yourteam.cloudflareaccess.com`).
   - Store `CF_ACCESS_AUDIENCE` as a Worker secret.
3. Search engines are already excluded from admin endpoints:
   - `src/pages/robots.txt.ts` emits `Disallow: /_emdash/` and lists both `/sitemap-index.xml` and `/sitemap-blog.xml`.
   - `astro.config.ts` filters `/_emdash` out of the static sitemap.

### Step D — Deploy & Complete First-Run Setup

1. `package.json` declares `"emdash": { "seed": "seed/blog-seed.json" }`, bundling the schema and starter content into the Worker build (`virtual:emdash/seed`).
2. Push to `main` (or run `bun run cf:deploy`) to deploy the Worker with `DB` and `MEDIA` bindings.
3. Open `https://your-domain.com/_emdash/admin/` immediately to create the admin passkey account and initialize the collections.
4. In EmDash **Settings**, disable **Staging** mode once ready for public indexing.

> Never re-apply `seed/blog-seed.json` to an active production database — the seed is for initial bootstrapping only.

---

## 3. Managing Roadmap & Changelog

Both `/roadmap/` and `/changelog/` query the EmDash `roadmap` collection:

- **`in-progress`**, **`up-next`**, **`exploring`**, and **`not-planned`** render on `/roadmap/` ordered by `sort_order` ascending.
- **`shipped`** renders on `/changelog/` ordered newest `shipped_at` date first, then `sort_order`.
- Moving an item to `shipped` and setting `shipped_at` automatically promotes it from the Roadmap to the Changelog on the next edge cache refresh (within 60 seconds).

---

## 4. Programmatic / Agent Editing via EmDash MCP

EmDash exposes a built-in MCP endpoint at `https://your-domain.com/_emdash/api/mcp` for safe content, taxonomy, media, and settings updates (preserving revisions and cache invalidation):

- Create a scoped API token in `/_emdash/admin/settings/api-tokens` (e.g., `content:read`, `content:write`, `mcp:tools`) or authenticate via OAuth.
- Prefer the EmDash MCP endpoint or `/_emdash/admin/` over raw SQL writes so revisions and edge cache tags stay consistent.
