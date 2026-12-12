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
- **Unified Cloudflare Runtime**: Runs inside `workerd` in `astro dev`, `astro preview`, and `astro build` using Cloudflare D1 (`DB`) and R2 (`MEDIA`) bindings declared in `cloudflare.config.ts`.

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

- [Bun](https://bun.sh) v1.3+ (recommended)
- [Node.js](https://nodejs.org) v24.22+ (required by the `cf` CLI)

### Local Setup

1. Install dependencies:

   ```bash
   bun install
   ```
2. Start the dev server (runs in `workerd` with automatic local D1 & R2 emulation and EmDash seed bootstrapping):

   ```bash
   bun run dev
   ```
3. Open `http://localhost:4321` (and `http://localhost:4321/_emdash/admin/` for the CMS admin).

## Commands

| Command               | Action                                                   |
| :-------------------- | :------------------------------------------------------- |
| `bun install`         | Install dependencies                                     |
| `bun run blog:seed`   | Seed local EmDash SQLite DB with starter posts & roadmap |
| `bun run dev`         | Start local dev server (`http://localhost:4321`)         |
| `bun run build`       | Production build targeting Cloudflare Workers (D1 + R2)  |
| `bun run preview`     | Preview production build locally                         |
| `bun run cf:deploy`   | Build and deploy via `cf deploy --prebuilt`              |
| `bun run cf:typegen`  | Generate Cloudflare Worker binding types                 |
| `bun run check`       | Run Biome lint + format + Tailwind class sort check      |
| `bun run check:write` | Auto-fix Biome lint and formatting issues                |
| `bun run type-check`  | Run `astro sync && tsc --noEmit`                         |
| `bun run test`        | Run Vitest unit tests                                    |

## Documentation

- [CLAUDE.md](./CLAUDE.md) — Architecture overview, conventions, and agent guide
- [CHANGELOG.md](./CHANGELOG.md) — Full history of boilerplate modifications
- [docs/EMDASH_SETUP.md](./docs/EMDASH_SETUP.md) — Local EmDash workflow, Cloudflare D1/R2 provisioning, Cloudflare Access, and MCP setup
- [docs/DESIGN_SYSTEM.md](./docs/DESIGN_SYSTEM.md) — Design tokens, typography, and component usage
- [docs/GTM_COOKIE_CONSENT.md](./docs/GTM_COOKIE_CONSENT.md) — Cookie consent, GTM Consent Mode v2, and PostHog setup

## License

MIT — see [LICENSE](./LICENSE).
