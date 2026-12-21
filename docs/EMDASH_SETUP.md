# EmDash CMS Setup & Editorial Guide

The blog, product roadmap (`/roadmap/`), and changelog (`/changelog/`) are powered by **EmDash** (`emdash` + `@emdash-cms/cloudflare`), embedded in the same Astro 7 Cloudflare Worker as the marketing site. Content and taxonomies live in Cloudflare **D1**; uploaded media lives in a Cloudflare **R2** bucket.

Publishing, editing, translating, uploading images, and updating roadmap or changelog items all happen at `/_emdash/admin/`. Changes go live within about 60 seconds, with **no rebuild or redeploy**.

---

## Architecture

| Layer               | Local Dev (`bun run dev`)                                                                                              | Cloudflare Production (`cloudflare.config.ts`)                                |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| **Runtime**         | Real Cloudflare Workers runtime (`workerd`) via `@astrojs/cloudflare` v15                                              | Cloudflare Workers (`workerd`)                                                |
| **Database**        | Local D1 emulation (`DB` binding), persisted in `.cloudflare/state/`                                                   | D1 binding `DB` (`astro-boilerplate-blog-db`)                                 |
| **Media / Images**  | Local R2 emulation (`MEDIA` binding), persisted in `.cloudflare/state/`                                                | R2 bucket binding `MEDIA` (`astro-boilerplate-blog-media`)                    |
| **Content loader**  | `src/live.config.ts` (`emdashLoader()`)                                                                                | `src/live.config.ts` (`emdashLoader()`)                                       |
| **Auth**            | EmDash built-in passkey/session auth                                                                                   | EmDash auth + optional Cloudflare Access SSO on `/_emdash/*`                  |
| **SEO & Discovery** | SSR `/blog`, `/categories`, `/tags`, `/archives`, `/rss.xml`, `/search`, `/sitemap-blog.xml`, `/roadmap`, `/changelog` | Same SSR routes with edge caching (see [Caching](#5-caching))                   |

The EmDash integration is configured in `astro.config.ts`:

```ts
emdash({
  database: d1({ binding: "DB", session: "auto" }),
  storage: r2({ binding: "MEDIA", publicUrl: process.env.EMDASH_MEDIA_PUBLIC_URL }),
  auth: access({ ... }), // only when CF_ACCESS_TEAM_DOMAIN is set
  siteUrl: SITE.website,
})
```

EmDash is skipped when running Vitest, so unit tests don't need D1 or R2.

---

## 1. Local Development

1. Install dependencies and start the dev server once so Miniflare creates the local D1 database:

   ```bash
   bun install
   bun run dev
   ```

2. Open `http://localhost:4321/blog/` once (to initialize local D1 under `.cloudflare/state/v3/d1/`), then seed starter content into local D1:

   ```bash
   bun run blog:seed
   ```

   Restart `bun run dev` (or hard-refresh) so Miniflare picks up the newly seeded SQLite rows.

3. Open `http://localhost:4321/_emdash/admin/` and create the admin account with a passkey (or use the dev bypass link printed in the terminal).

4. Browse the EmDash-backed pages:
   - `http://localhost:4321/blog/`: blog
   - `http://localhost:4321/roadmap/`: product roadmap
   - `http://localhost:4321/changelog/`: shipped changelog

### How the starter content gets in

`package.json` points EmDash at the seed file:

```json
"emdash": { "seed": "seed/blog-seed.json" }
```

EmDash bundles that file into the Worker as `virtual:emdash/seed`. On the **first request against an empty database**, EmDash's runtime auto-seed initializes settings and schema metadata without inserting sample content rows. To load the starter blog posts, roadmap/changelog items, and taxonomies locally, run `bun run blog:seed` (which runs `scripts/seed-emdash.ts` against Miniflare's local D1 `.sqlite` database under `.cloudflare/state/v3/d1/miniflare-D1DatabaseObject/`).

The seed contains 3 English blog posts, 9 roadmap/changelog items, and `category` and `tag` taxonomies with labels in all 5 locales.

### Reset local data

Local D1 and R2 data lives in `.cloudflare/state/` (git-ignored). To start over from a clean database:

```bash
rm -rf .cloudflare/state
bun run dev
# Visit http://localhost:4321/blog/ once, then run:
bun run blog:seed
```

You'll need to create the admin account again.

### `bun run blog:seed`

Runs `scripts/seed-emdash.ts`, which discovers local Miniflare D1 databases under `.cloudflare/state/v3/d1/miniflare-D1DatabaseObject/` (falling back to `.wrangler/state/v3/d1/miniflare-D1DatabaseObject/`) and runs `emdash seed --content --on-conflict=update seed/blog-seed.json` on each. Pass `--db ./.emdash/local.db` if you want to test the seed against a standalone SQLite file instead.

---

## 2. Content Model

The collections are defined in `seed/blog-seed.json`. EmDash generates matching TypeScript types in `emdash-env.d.ts` when the dev server starts (don't edit that file by hand).

### `posts` (Blog Posts)

URL pattern `/blog/{slug}/`. Supports drafts, revisions, preview, search, and SEO fields.

| Field            | Type          | Required | Notes                                                                    |
| :--------------- | :------------ | :------- | :----------------------------------------------------------------------- |
| `title`          | string        | Yes      |                                                                          |
| `description`    | text          | Yes      | Used for the meta description, listings, and OG cards                    |
| `content`        | PortableText  | Yes      | Post body                                                                |
| `featured_image` | image         |          | Uploaded to R2                                                           |
| `author`         | string        |          |                                                                          |
| `pub_datetime`   | datetime      | Yes      | Publish date shown on the post and used for sorting                      |
| `mod_datetime`   | datetime      |          | "Updated" date                                                           |
| `timezone`       | string        |          | IANA timezone for displaying dates; defaults to `SITE.timezone`          |
| `featured`       | boolean       |          | Stored on the post; no page renders it yet                               |
| `canonical_url`  | url           |          | Overrides the canonical URL (for cross-posted articles)                  |

Posts are tagged with two taxonomies:

- **`category`** (hierarchical): listed at `/categories/` and `/categories/<slug>/`.
- **`tag`**: listed at `/tags/` and `/tags/<slug>/`.

Both taxonomies have localized labels for every locale.

### `roadmap` (Roadmap Items)

Not routable (items have no page of their own). Supports drafts, revisions, and search.

| Field         | Type     | Required | Notes                                                                                          |
| :------------ | :------- | :------- | :--------------------------------------------------------------------------------------------- |
| `title`       | string   | Yes      |                                                                                                |
| `stage`       | select   | Yes      | `in-progress`, `up-next`, `exploring`, `shipped`, `not-planned`                                |
| `area`        | select   | Yes      | `Platform`, `AI & Workflows`, `CMS & Content`, `Billing & Auth`, `Performance`, `Integrations`, `Security`, `Scope` |
| `description` | text     | Yes      |                                                                                                |
| `sort_order`  | integer  |          | Lower numbers appear first                                                                     |
| `link_url`    | string   |          | Optional link (docs, PR, announcement)                                                         |
| `link_label`  | string   |          | Text for `link_url`                                                                            |
| `issue_key`   | string   |          | Tracker reference, for example `PROJ-42`                                                       |
| `shipped_at`  | datetime |          | Date shown on the changelog                                                                    |

To add or change fields, edit the collection in the admin (or in the seed for new installs), then restart the dev server so `emdash-env.d.ts` is regenerated, and update the normalizers in `src/lib/blogHelpers.ts` or `src/lib/roadmapHelpers.ts`.

---

## 3. Translations

The site supports 5 locales: `en` (default, unprefixed), `es`, `fr`, `de`, and `pt`. EmDash reads them from the Astro `i18n` config.

- Each translation of a post is a **separate entry** with its own locale and slug, linked to the original through EmDash's translation group. Create translations from the post's editor in the admin.
- Linked translations appear in the post's language switcher and as `hreflang` alternates in the page `<head>` and in `/sitemap-blog.xml`.
- Listings, RSS feeds, categories, tags, and search only show posts in the current locale.
- **There is no fallback.** If a post has no translation for a locale, its URL in that locale (for example `/es/blog/<slug>/`) returns 404 rather than showing the English version.

Roadmap and changelog pages are English-only and live at `/roadmap/` and `/changelog/` without a locale prefix.

---

## 4. Managing Roadmap & Changelog

Both `/roadmap/` and `/changelog/` query the EmDash `roadmap` collection:

- **`in-progress`**, **`up-next`**, **`exploring`**, and **`not-planned`** render on `/roadmap/`, ordered by `sort_order` ascending.
- **`shipped`** renders on `/changelog/`, ordered by newest `shipped_at` first, then `sort_order`.
- Moving an item to `shipped` and setting `shipped_at` moves it from the roadmap to the changelog on the next cache refresh (within 60 seconds).

---

## 5. Caching

Pages backed by EmDash are rendered on demand and cached at the edge through Astro's route cache (`cacheCloudflare()`):

| Response                                                                   | Cache policy                                                     |
| :------------------------------------------------------------------------- | :--------------------------------------------------------------- |
| Blog listings, posts, categories, tags, archives, RSS, roadmap, changelog  | 60 seconds, then up to 300 seconds stale-while-revalidate; tagged with EmDash cache tags |
| Dynamic OG images (`/blog/<slug>/index.png`)                               | `s-maxage=3600, stale-while-revalidate=86400`                    |
| Draft previews and search results                                          | Not cached (`no-store`)                                          |

Editing content through the admin or MCP keeps cache tags consistent. Writing to D1 directly with SQL bypasses this, so changes may not appear until the cache expires.

---

## 6. Cloudflare Production Provisioning (One-Time)

### Step A: Create the D1 database and R2 media bucket

```bash
npx cf d1 create astro-boilerplate-blog-db
npx cf r2 bucket create astro-boilerplate-blog-media
```

If you rename the database or bucket, update `cloudflare.config.ts`:

```ts
env: {
  ASSETS: bindings.assets(),
  DB: bindings.d1({ name: "astro-boilerplate-blog-db" }),
  MEDIA: bindings.r2({ name: "astro-boilerplate-blog-media" }),
}
```

### Step B: Enable Cloudflare Email Service (for magic links & transactional email)

The Worker declares a Cloudflare Email Service `send_email` binding (`EMAIL: bindings.sendEmail()`) in `cloudflare.config.ts` and registers a native EmDash email transport plugin (`src/lib/cloudflareEmailPlugin.ts`) in `astro.config.ts`:

1. Onboard your sending domain (for example `notification.cfstack.fans`) to **Cloudflare Email Service** in the Cloudflare Dashboard so SPF/DKIM/DMARC records are active.
2. Optionally set `EMDASH_EMAIL_FROM` (defaults to `welcome@notification.cfstack.fans`) as a GitHub Actions repository variable, or customize the sender address and display name in **EmDash Admin → Plugins → Cloudflare Email Service**.

### Step C: Attach a public custom domain to R2 (recommended)

Serving images from a custom R2 domain (for example `https://images.your-domain.com`) avoids Worker invocations on image reads and lets Cloudflare's CDN cache media directly:

1. In the Cloudflare Dashboard → **R2** → `astro-boilerplate-blog-media` → **Settings** → **Public Access** → **Custom Domains**, add `images.your-domain.com`.
2. Set `EMDASH_MEDIA_PUBLIC_URL=https://images.your-domain.com` as a GitHub Actions repository variable (and in `.env` if you build for production locally). It's read at build time.

Without it, media is served through the Worker.

### Step D: Protect `/_emdash/*` with Cloudflare Access

1. In Cloudflare Zero Trust → **Access** → **Applications** → **Self-hosted**, create an application protecting `your-domain.com/_emdash`. Copy its **Application Audience (AUD) tag**.
2. _(Optional)_ To sign editors into EmDash automatically with their Access identity:
   - Set `CF_ACCESS_TEAM_DOMAIN` (for example `yourteam.cloudflareaccess.com`) as a GitHub Actions repository variable. It's read at build time and turns on Access auth.
   - Store the AUD tag as a Worker secret. The `cf` CLI can't set a single secret yet, so use Wrangler through `npx`:

     ```bash
     npx wrangler secret put CF_ACCESS_AUDIENCE --name astro-boilerplate-marketing-website
     ```

   Editors who pass Access are created in EmDash on first sign-in with the **Editor** role (`defaultRole: 40` in `astro.config.ts`). Change roles in the EmDash admin if someone needs more access.
3. Search engines are already kept away from the admin:
   - `src/pages/robots.txt.ts` emits `Disallow: /_emdash/` and lists both `/sitemap-index.xml` and `/sitemap-blog.xml`.
   - `astro.config.ts` filters `/_emdash` out of the static sitemap.

### Step E: Deploy and finish first-run setup

1. Push to `main` (or run `bun run cf:deploy`) to deploy the Worker with the `DB`, `MEDIA`, and `EMAIL` bindings.
2. EmDash runs its D1 migrations automatically on the first request.
3. Open `https://your-domain.com/_emdash/admin/` right away to complete the setup wizard (until you do, anyone who reaches `/_emdash/admin/setup` can claim it, so set up Access in Step D first if the site is already public):
   - **Site:** choose **Sample content** on a brand-new database to import the starter posts, taxonomies, and roadmap items bundled from `seed/blog-seed.json`, or **Empty site** to start blank.
   - **Account:** create the admin passkey account.
4. Replace or delete the starter posts and roadmap items in the admin.
5. In EmDash **Settings**, turn off **Staging** mode when you're ready to be indexed.

> Never re-apply `seed/blog-seed.json` to a live production database or edit live content via direct SQL. Both bypass EmDash's write path (no revisions and stale caches). Use the admin UI or MCP endpoint for live content changes; `bun run blog:seed` is for local development only.

---

## 7. Programmatic / Agent Editing via EmDash MCP

EmDash exposes an MCP endpoint at `https://your-domain.com/_emdash/api/mcp` for content, taxonomy, media, and settings updates that keep revisions and cache invalidation intact:

- Create a scoped API token at `/_emdash/admin/settings/api-tokens` (for example `content:read`, `content:write`, `mcp:tools`), or authenticate with OAuth.
- Prefer the MCP endpoint or the admin over raw SQL writes so revisions and cache tags stay consistent.

---

## Code Map

| File                                         | What it does                                                                            |
| :------------------------------------------- | :-------------------------------------------------------------------------------------- |
| `astro.config.ts`                            | Registers the EmDash integration (D1, R2, optional Access) and the sitemap entries     |
| `cloudflare.config.ts`                       | Declares the `DB` and `MEDIA` bindings                                                  |
| `src/live.config.ts`                         | Live content collection backed by `emdashLoader()`                                      |
| `src/lib/blog.ts`                            | Post queries, taxonomy terms, translations, search, sitemap URLs, route cache helper   |
| `src/lib/blogHelpers.ts`                     | Pure helpers: normalizing EmDash entries, pagination, related posts, date formatting   |
| `src/lib/roadmap.ts` / `roadmapHelpers.ts`   | Roadmap and changelog queries and grouping                                              |
| `src/pages/[...locale]/blog/`                | Blog index, post pages, and dynamic OG images                                           |
| `src/pages/roadmap/`, `src/pages/changelog/` | Roadmap and changelog pages                                                             |
| `src/pages/sitemap-blog.xml.ts`              | Live blog sitemap with `hreflang` alternates                                            |

The pure helpers are covered by `src/lib/blog.test.ts` and `src/lib/roadmap.test.ts`.

---

## Troubleshooting

- **Blog or roadmap is empty locally:** EmDash's cold-start auto-seed only initializes settings/schema without content rows. Visit `http://localhost:4321/blog/` once while `bun run dev` is running so Miniflare creates `.cloudflare/state/v3/d1/`, run `bun run blog:seed`, and restart `bun run dev`.
- **A post shows on `/blog/` but 404s in another language:** that locale has no translation; see [Translations](#3-translations).
- **An edit doesn't show up:** wait up to 60 seconds for the edge cache. If you edited D1 directly, the cache tags weren't invalidated, so wait for it to expire or re-save the entry in the admin.
- **Images load slowly or count against Worker requests:** set up the R2 custom domain and `EMDASH_MEDIA_PUBLIC_URL` (Step B).
