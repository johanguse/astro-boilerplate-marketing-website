# Astro SaaS Marketing Website Boilerplate

A production-ready, multilingual SaaS marketing website built with **Astro 7**, **Cloudflare Workers** (`@astrojs/cloudflare` v15 + `cf` CLI), **EmDash CMS** (D1 + R2), **Tailwind CSS v4** (OKLCH tokens), and **Base UI** (`@base-ui/react`, `base-nova`). Designed as the companion marketing site to `cloudflare-fullstack-boilerplate`.

## Features

### Visual Design System (Aligned with `cloudflare-fullstack-boilerplate`)

- **Navy + Sky Blue OKLCH Palette**: Perceptually uniform semantic tokens with WCAG AA 4.5:1+ contrast in light and dark modes.
- **Typography**: **Plus Jakarta Sans** for display and body text paired with **IBM Plex Mono** for code and metadata.
- **Base UI Primitives (`base-nova`)**: 14 accessible UI components powered by `@base-ui/react` (`Button`, `Badge`, `Card`, `Accordion`, `Dialog`, `Sheet`, `Tabs`, `Select`, `DropdownMenu`, `Avatar`, `Input`, `Label`, `Textarea`, `Separator`).
- **Zero-JS Marketing Sections**: Static sections (`Header`, `Footer`, `HeroSection`, `FeatureGrid`, `StatsSection`, `PricingSection`, `CTASection`) ship zero client React JavaScript; interactive islands hydrate on demand via `client:idle` / `client:visible`.
- **Accessibility First**: Skip-to-content link, 44px touch targets, visible keyboard focus rings, `prefers-reduced-motion` support, and Lucide SVG icons everywhere (no emojis).

### Embedded EmDash CMS (Zero-Rebuild Publishing)

- **Localized Blog**: Full blog at `/blog/` with PortableText rendering, featured images, categories (`/categories/`), tags (`/tags/`), archives (`/archives/`), per-locale RSS (`/rss.xml`), draft preview banners, and automatic `hreflang` translation alternates.
- **Live Product Roadmap & Changelog**: Managed in EmDash's `roadmap` collection and rendered live at `/roadmap/` and `/changelog/`.
- **Edge FTS5 Search**: Server-rendered `/search/` backed by EmDash full-text search with substring fallback — no static search index required.
- **Dynamic Blog Sitemap & OG Cards**: Live `/sitemap-blog.xml` and dynamic Satori/Resvg OG PNG cards at `/blog/<slug>/index.png`.
- **Unified Cloudflare Runtime**: Runs inside `workerd` in `astro dev`, `astro preview`, and `astro build` using Cloudflare D1 (`DB`), R2 (`MEDIA`), and Email Service (`EMAIL`) bindings declared in `cloudflare.config.ts`.

### Internationalization, Analytics & SEO

- **5 Languages**: English (default, unprefixed), Spanish (`/es/`), French (`/fr/`), German (`/de/`), and Portuguese (`/pt/`), with strictly typed translation dictionaries (`src/i18n/`).
- **Privacy-First Analytics**: GDPR cookie consent (`vanilla-cookieconsent`) driving both **Google Tag Manager Consent Mode v2** and **PostHog** (opted out with zero persistence until analytics consent is granted).
- **Spam-Protected Contact Form**: Cloudflare Turnstile + Astro server endpoint (`/api/contact`).
- **AI & Search Discovery**: Per-page JSON-LD (`WebSite`, `Organization`, `BlogPosting`, `WebPage`, `BreadcrumbList`), `/robots.txt`, static + live XML sitemaps, and `/llms.txt`.

## Tech Stack

- **Framework**: [Astro 7.5](https://astro.build)
- **Edge Runtime**: [Cloudflare Workers](https://workers.cloudflare.com) (`@astrojs/cloudflare` v15 + `cf` CLI)
- **CMS**: [EmDash](https://emdash.dev) (`emdash` + `@emdash-cms/cloudflare`)
- **UI Primitives**: [Base UI](https://base-ui.com) (`@base-ui/react`) + [shadcn/ui](https://ui.shadcn.com) (`base-nova`)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com) (OKLCH CSS variables)
- **Icons**: [Lucide](https://lucide.dev)
- **Interactivity**: [React 19](https://react.dev)
- **Lint & Format**: [Biome 2.6](https://biomejs.dev) (including Tailwind class sorting)
- **Testing**: [Vitest 5](https://vitest.dev)
- **Package Manager**: [Bun](https://bun.sh)

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) v1.3+ (package manager and script runner)
- [Node.js](https://nodejs.org) v24.22+ (required by the `cf` CLI, which does not run on Bun)

### Local Setup

1. Install dependencies:

   ```bash
   bun install
   ```

2. Copy the environment template (every variable is optional for local development):

   ```bash
   cp .env.example .env
   ```

3. Start the dev server:

   ```bash
   bun run dev
   ```

   The dev server runs in `workerd` with local D1 and R2 emulation. On the first request against an empty database, EmDash initializes its schema and settings (and creates `.cloudflare/state/v3/d1/`).

4. Seed starter blog posts, roadmap items, and taxonomies into local D1:

   ```bash
   bun run blog:seed
   ```

   This runs `scripts/seed-emdash.ts` to apply [`seed/blog-seed.json`](./seed/blog-seed.json) (3 English posts, 9 roadmap/changelog items, and category/tag taxonomies) directly to Miniflare's local D1 SQLite database. Restart `bun run dev` (or refresh) to view the seeded entries.

5. Open the site and the CMS:
   - `http://localhost:4321/`: marketing site
   - `http://localhost:4321/blog/`, `/roadmap/`, `/changelog/`: EmDash-backed pages
   - `http://localhost:4321/_emdash/admin/`: CMS admin. On first visit, create the admin account with a passkey.

Local D1 and R2 data lives in `.cloudflare/state/` (git-ignored). Delete that folder to reset the CMS to the seed. See [docs/EMDASH_SETUP.md](./docs/EMDASH_SETUP.md#reset-local-data).

## Managing Content

All blog, roadmap, and changelog content is edited in EmDash at `/_emdash/admin/`, both locally and in production. Published changes appear within about 60 seconds with no rebuild or redeploy.

- **Blog posts** are localized. Each translation is its own entry, linked through EmDash's translation groups, and the site emits `hreflang` alternates automatically. A post with no translation for a locale returns 404 on that locale's URL; there is no fallback to English.
- **Roadmap items** move between `/roadmap/` and `/changelog/` by changing their `stage`. Set `stage` to `shipped` and fill `shipped_at` to publish an item to the changelog.
- **Agents and scripts** can edit content through EmDash's MCP endpoint at `/_emdash/api/mcp`.

The content model, translation workflow, and caching are documented in [docs/EMDASH_SETUP.md](./docs/EMDASH_SETUP.md).

## Environment Variables

| Variable                                                | When it's read             | Purpose                                                                            |
| :------------------------------------------------------ | :------------------------- | :--------------------------------------------------------------------------------- |
| `PUBLIC_GTM_ID`                                         | Build                      | Google Tag Manager container (Consent Mode v2)                                     |
| `PUBLIC_GOOGLE_SITE_VERIFICATION`                       | Build                      | Google Search Console verification meta tag                                        |
| `PUBLIC_POSTHOG_KEY` / `PUBLIC_POSTHOG_HOST`            | Build                      | PostHog analytics (consent-gated)                                                  |
| `TURNSTILE_SITE_KEY`                                    | Build                      | Turnstile widget on the contact form                                               |
| `TURNSTILE_SECRET_KEY`                                  | Runtime (Worker secret)    | Server-side Turnstile verification in `/api/contact`                               |
| `EMDASH_MEDIA_PUBLIC_URL`                               | Build                      | Public custom domain of the R2 media bucket (for example `https://images.example.com`) |
| `EMDASH_EMAIL_FROM`                                     | Build                      | Verified sender email address on a Cloudflare Email Service domain for EmDash magic links and transactional email (defaults to `welcome@notification.cfstack.fans`) |
| `CF_ACCESS_TEAM_DOMAIN`                                 | Build                      | Enables Cloudflare Access SSO for the EmDash admin                                 |
| `CF_ACCESS_AUDIENCE`                                    | Runtime (Worker secret)    | Access application audience tag, required when `CF_ACCESS_TEAM_DOMAIN` is set      |

Build-time variables come from `.env` locally and from GitHub Actions repository variables in CI (see [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml)). Runtime secrets are stored on the Worker; see [Deployment](#deployment).

## Deployment

The site deploys to Cloudflare Workers as a single Worker that serves both the marketing pages and EmDash.

1. **Create the D1 database and R2 bucket once:**

   ```bash
   npx cf d1 create astro-boilerplate-blog-db
   npx cf r2 bucket create astro-boilerplate-blog-media
   ```

   If you choose different names or create a new database, update the bindings (including the D1 `id`) in [`cloudflare.config.ts`](./cloudflare.config.ts). To rename the Worker, change `worker.name` in the same file.

2. **Onboard your sending domain to Cloudflare Email Service** (required for EmDash magic-link authentication and transactional emails):
   - Enable Email Sending for your domain (for example `notification.cfstack.fans`) in the Cloudflare Dashboard so SPF/DKIM/DMARC records are active.
   - Optionally set `EMDASH_EMAIL_FROM` as a GitHub Actions repository variable (or customize the sender in **EmDash Admin → Plugins → Cloudflare Email Service**).

3. **Set your domain** in `SITE.website` in [`src/config.ts`](./src/config.ts).

4. **Add GitHub repository settings** (`Settings > Secrets and variables > Actions`):
   - Secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, and optionally `PUBLIC_POSTHOG_KEY`.
   - Variables: any build-time variables from the table above that you use.

5. **Store runtime secrets on the Worker.** The `cf` CLI cannot set a single secret yet, so use Wrangler through `npx` (it doesn't need to be a project dependency):

   ```bash
   npx wrangler secret put TURNSTILE_SECRET_KEY --name astro-boilerplate-marketing-website
   npx wrangler secret put CF_ACCESS_AUDIENCE --name astro-boilerplate-marketing-website
   ```

6. **Push to `main`.** [`deploy.yml`](./.github/workflows/deploy.yml) builds the site and runs `cf deploy --prebuilt --no-provision`. To deploy from your machine instead, run `bun run cf:deploy`.

7. **Finish the CMS setup:** open `https://your-domain.com/_emdash/admin/` right after the first deploy to run the EmDash setup wizard (choose **Sample content** on a fresh database to import the starter posts and roadmap from `seed/blog-seed.json`, or **Empty site** to start blank), create the admin account, protect `/_emdash/*` with Cloudflare Access, and turn off EmDash's **Staging** mode when you're ready to be indexed.

Steps 1, 2, and 7 are covered in detail in [docs/EMDASH_SETUP.md](./docs/EMDASH_SETUP.md#6-cloudflare-production-provisioning-one-time). Pull requests run lint, type-check, tests, and a build through [`ci.yml`](./.github/workflows/ci.yml).

## Commands

| Command               | Action                                                                                          |
| :-------------------- | :---------------------------------------------------------------------------------------------- |
| `bun install`         | Install dependencies                                                                            |
| `bun run dev`         | Start the dev server in `workerd` (`http://localhost:4321`)                                     |
| `bun run build`       | Production build targeting Cloudflare Workers (D1 + R2)                                         |
| `bun run preview`     | Preview the production build locally in `workerd`                                               |
| `bun run cf:deploy`   | Build and deploy with `cf deploy --prebuilt`                                                    |
| `bun run cf:typegen`  | Regenerate Cloudflare binding types (`.cloudflare/types/`)                                      |
| `bun run blog:seed`   | Seed local Miniflare D1 (`.cloudflare/state/v3/d1/`) with collections, taxonomies, and starter content from `seed/blog-seed.json` |
| `bun run check`       | Biome lint, format, and Tailwind class sorting check                                            |
| `bun run check:write` | Auto-fix Biome lint and formatting issues                                                       |
| `bun run type-check`  | `astro sync && tsc --noEmit` (TypeScript 7; `.astro` files are not type-checked)                |
| `bun run test`        | Run Vitest unit tests                                                                           |
| `bun run coverage`    | Run tests with a coverage report                                                                |

## Project Structure

```text
├── cloudflare.config.ts      # Worker name and bindings (ASSETS, DB, MEDIA, EMAIL) for the cf CLI
├── astro.config.ts           # Astro, Cloudflare adapter, EmDash integration, env schema
├── emdash-env.d.ts           # Generated EmDash collection types (Post, Roadmap)
├── seed/blog-seed.json       # EmDash schema and starter content
├── docs/                     # Setup and design guides
└── src/
    ├── live.config.ts        # Live content collection backed by emdashLoader()
    ├── config.ts             # Site settings (domain, posts per page, OG images)
    ├── components/
    │   ├── sections/         # Static marketing sections (zero client JS)
    │   └── ui/               # Base UI primitives (base-nova)
    ├── i18n/                 # Locale config and typed translation dictionaries
    ├── layouts/
    ├── lib/
    │   ├── blog.ts           # EmDash queries for posts, taxonomies, search, sitemap
    │   ├── cloudflareEmailPlugin.ts # Native EmDash email transport using Cloudflare Email Service
    │   ├── roadmap.ts        # EmDash queries for roadmap and changelog
    │   └── posthog.ts        # Consent-gated PostHog client
    ├── pages/                # Routes (marketing, blog, roadmap, changelog, API)
    └── styles/               # Tailwind v4 theme and OKLCH tokens
```

## Upgrading from v3

Version 4 replaces the Markdown blog in `src/data/blog/` with EmDash, removes Pagefind in favor of EmDash full-text search, and swaps Radix UI for Base UI. Existing Markdown posts need to be re-created in EmDash, or converted to PortableText and added to `seed/blog-seed.json` before the first run. The full list of changes is in [CHANGELOG.md](./CHANGELOG.md).

## Documentation

- [docs/EMDASH_SETUP.md](./docs/EMDASH_SETUP.md): EmDash content model, translations, caching, D1/R2 provisioning, Cloudflare Access, MCP, and troubleshooting
- [docs/DESIGN_SYSTEM.md](./docs/DESIGN_SYSTEM.md): design tokens, typography, and component conventions
- [docs/GTM_COOKIE_CONSENT.md](./docs/GTM_COOKIE_CONSENT.md): cookie consent, GTM Consent Mode v2, and PostHog
- [CLAUDE.md](./CLAUDE.md): architecture overview and conventions for coding agents
- [CHANGELOG.md](./CHANGELOG.md): release history

## License

MIT — see [LICENSE](./LICENSE).
