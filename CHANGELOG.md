# Changelog

All notable changes to this boilerplate are documented in this file.

## [4.1.0] - 2026-12-21

### Added

- **Cloudflare Email Service Integration for EmDash**:
  - Declared `EMAIL: bindings.sendEmail()` in `cloudflare.config.ts` and regenerated Cloudflare Workers binding types via `bun run cf:typegen`.
  - Added native EmDash email transport plugin (`src/lib/cloudflareEmailPlugin.ts`) registering the exclusive `email:deliver` hook over `env.EMAIL.send(...)` for magic-link authentication and transactional emails (defaulting to `welcome@notification.cfstack.fans`, configurable via `EMDASH_EMAIL_FROM` or EmDash plugin settings).
  - Added 7 unit tests in `src/lib/cloudflareEmailPlugin.test.ts`.
- **Feature Request Page & Form**: added `/roadmap/request/` so visitors can submit feature ideas directly from the roadmap and changelog.

### Changed

- **Deterministic CI Deploys**: added explicit D1 database `id` to `DB` in `cloudflare.config.ts` and switched `.github/workflows/deploy.yml` to `npx cf deploy --prebuilt --no-provision` to skip remote resource auto-provisioning checks in CI.
- **EmDash v1.8.0 & Documentation**: upgraded `emdash` and `@emdash-cms/cloudflare` to `1.8.0`, updated `README.md`, `docs/EMDASH_SETUP.md`, and `.env.example` with Cloudflare Email Service setup and the first-run Setup Wizard (`/_emdash/admin/setup`) sample-content flow.

---

## [4.0.0] - 2026-12-11

### Added — EmDash CMS Integration (from `speedints-website`)

- **Embedded EmDash CMS** (`emdash` + `@emdash-cms/cloudflare`) running inside the same Astro 7 Cloudflare Worker with zero-rebuild publishing at `/_emdash/admin/`.
- **Unified Cloudflare Workers Runtime (`workerd`)**: `@astrojs/cloudflare` v15 runs `astro dev`, `astro preview`, and `astro build` (including prerendered routes) inside the Cloudflare Workers runtime with **D1** (`DB`) and **R2** (`MEDIA`) bindings declared in `cloudflare.config.ts`, plus optional Cloudflare Access SSO (`CF_ACCESS_TEAM_DOMAIN` / `CF_ACCESS_AUDIENCE`).
- **Live Content Collections** (`src/live.config.ts`, `emdash-env.d.ts`, `seed/blog-seed.json`):
  - `posts` collection with PortableText body, featured images, localized `category` and `tag` taxonomies, draft revisions, preview banners, and `hreflang` translation groups.
  - `roadmap` collection powering both `/roadmap/` (`in-progress`, `up-next`, `exploring`, `not-planned`) and `/changelog/` (`shipped`, sorted newest `shipped_at` first).
- **Dynamic Blog, Search & SEO Routes**:
  - SSR routes for `/[...locale]/blog/`, `/[...locale]/blog/[...slug]/`, `/[...locale]/blog/[...slug]/index.png`, `/[...locale]/categories/`, `/[...locale]/tags/`, `/[...locale]/archives/`, `/[...locale]/rss.xml`, and `/[...locale]/search/` (FTS5 full-text search with substring fallback).
  - Live `/sitemap-blog.xml` with `xhtml:link` `hreflang` alternates, `/robots.txt` disallowing `/_emdash/`, and `/llms.txt` AI discovery manifest.
- **Unit Tests**: added `src/lib/blog.test.ts` and `src/lib/roadmap.test.ts` covering locale/page parsing, pagination, related post scoring, date formatting, XML sitemap generation, and roadmap/changelog grouping.
- **Documentation & CI**: added `CLAUDE.md`, `docs/EMDASH_SETUP.md`, `CHANGELOG.md`, and `.github/workflows/ci.yml` PR quality workflow.

### Changed — Design System & Base UI Alignment (from `cloudflare-fullstack-boilerplate` + UI/UX Pro Max)

- **Migrated UI primitives from Radix UI to Base UI** (`@base-ui/react`, shadcn `base-nova` style in `components.json`): converted `accordion`, `avatar`, `badge`, `button` (with built-in `loading` / `loadingText`), `card` (with `CardAction`), `dialog`, `dropdown-menu`, `input`, `label`, `select`, `separator`, `sheet`, `tabs`, and `textarea`. Removed all `@radix-ui/*` packages.
- **Aligned Visual Design System with `cloudflare-fullstack-boilerplate`**:
  - Adopted Navy + Sky Blue **OKLCH** color tokens (`src/styles/global.css`) with WCAG AA 4.5:1+ contrast in light and dark modes.
  - Switched display and body typography to **Plus Jakarta Sans** + **IBM Plex Mono**.
  - Updated OG image generation to `@cf-wasm/satori` + `@cf-wasm/resvg` so both prerendered `/og.png` and dynamic `/blog/<slug>/index.png` run natively inside Cloudflare `workerd` with the Navy + Sky Blue palette.
- **UI/UX Pro Max Accessibility & Performance Overhaul**:
  - Eliminated unnecessary `client:load` React islands across static marketing sections (`Header`, `Footer`, `HeroSection`, `FeatureGrid`, `StatsSection`, `PricingSection`, `CTASection`, `index.astro`, `features.astro`, `pricing.astro`); switched interactive islands (`MobileMenu`, `FeatureTabs`, `ContactForm`, `AccordionDemo`, `AvatarDemo`) to `client:idle` / `client:visible`.
  - Replaced all emoji icons (`⚡`, `📄`, `✍️`, `📊`, `🔐`, `🌐`, `🔌`, `🚀`, `✓`, `✗`) with semantic Lucide SVG icons (`aria-hidden="true"`).
  - Fixed invalid nested `<Button><a>` interactive elements in `Header.astro`, dead `/signup` / `/demo` / `/api` / `/careers` links, non-functional footer newsletter form, and `scale-105` pricing card overflow.
  - Added skip-to-content link, `prefers-reduced-motion` support (dropping movement while preserving opacity/color and functional spinners), 44px minimum touch targets, visible focus rings (`focus-outline`), and per-page JSON-LD (`WebSite`/`Organization` default, `BlogPosting` + `BreadcrumbList` on posts, `WebPage` + `BreadcrumbList` on roadmap/changelog).
  - Upgraded motion craft with shared CSS easing tokens (`--ease-out-quint`, `--ease-drawer`), GPU `scaleX` reading progress bar, measured-height Base UI accordions (`h-(--accordion-panel-height)`), asymmetric enter/exit Base UI popups/sheets, pointer-gated arrow micro-motion, first-paint hero stagger, and removal of `tw-animate-css` bloat and layout-shifting hover effects.
- **Consent-Gated PostHog Analytics**: added `src/lib/posthog.ts` (opted out by default with persistence disabled until analytics consent is granted in `CookieConsent.astro`, mirroring GTM Consent Mode v2).
- **Biome Tailwind Class Sorting**: enabled `nursery.useTailwindSortedClasses` and stricter style rules in `biome.json`, matching `cloudflare-fullstack-boilerplate`.

### Removed

- Removed legacy static markdown blog (`src/data/blog/`), Pagefind (`pagefind`, `@pagefind/default-ui`, `public/pagefind/`), `@xenova/transformers` + `scripts/generate-similarities.ts` + `src/assets/similarities.json`.
- Removed legacy ESLint and Prettier configs/packages (`eslint.config.js`, `.prettierrc.mjs`, `.prettierignore`, `prettier*`, `typescript-eslint`) in favor of Biome as the single linter and formatter.

---

## [3.0.1] - 2026-12-11

### Changed

- Migrated Cloudflare deployment configuration from Wrangler to `@astrojs/cloudflare` v15 and the `cf` CLI (`cloudflare.config.ts`).
- Upgraded Astro to v7.5, React to v19.3, TypeScript to v7, Tailwind CSS to v4.3, Biome to v2.6, and Vitest to v5.1.
