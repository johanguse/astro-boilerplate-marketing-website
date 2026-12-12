# CLAUDE.md

Guidance for AI coding agents and developers working in this repository.

## Commands

### Development

```bash
bun install          # Install dependencies
bun run dev          # Astro dev server in Cloudflare `workerd` runtime (D1 + R2) → http://localhost:4321
bun run preview      # Preview production build in `workerd`
bun run blog:seed    # Validate/seed standalone SQLite DB (.emdash/local.db) from seed/blog-seed.json
```

### Quality & Verification

```bash
bun run check        # Biome lint + format check (includes Tailwind class sorting)
bun run check:write  # Auto-fix Biome lint + formatting issues
bun run type-check   # astro sync && tsc --noEmit
bun run test         # Vitest unit tests (single run)
bun run coverage     # Vitest with coverage report
```

### Build & Deploy (Cloudflare Workers)

```bash
bun run build        # Production Astro build targeting Cloudflare Workers (D1 + R2)
bun run cf:typegen   # Regenerate Cloudflare Workers types via `cf` CLI
bun run cf:deploy    # Build + deploy to Cloudflare Workers (`cf deploy --prebuilt`)
```

## Architecture Overview

This is a multilingual SaaS marketing website boilerplate designed as the companion site to `cloudflare-fullstack-boilerplate`. It runs on **Astro 7** + **Cloudflare Workers** (`@astrojs/cloudflare` v15 + `cf` CLI) with an embedded **EmDash CMS**, **Tailwind CSS v4** (OKLCH tokens), and **Base UI** (`@base-ui/react`, `base-nova`).

### Rendering Strategy

- **Prerendered static routes** (`export const prerender = true`): Home, Features, Pricing, About, Contact, Legal pages, 404, Design System, `/robots.txt`, `/llms.txt`.
- **On-demand SSR edge routes** (`export const prerender = false`): Blog listings & posts, Categories, Tags, Archives, Search (EmDash FTS5), RSS, dynamic OG PNGs, `/sitemap-blog.xml`, `/roadmap/`, `/changelog/`, `/api/contact`, and `/_emdash/*`.
- **Zero-JS marketing sections**: `Header`, `Footer`, `HeroSection`, `FeatureGrid`, `StatsSection`, `PricingSection`, and `CTASection` ship zero client React JS. Only interactive surfaces (`MobileMenu`, `FeatureTabs`, `ContactForm`, `AccordionDemo`, `AvatarDemo`) hydrate via `client:idle` or `client:visible`.

### EmDash CMS (`src/live.config.ts`, `src/lib/blog.ts`, `src/lib/roadmap.ts`)

- **Unified Cloudflare Runtime (`workerd`)**: `@astrojs/cloudflare` v15 runs `astro dev`, `astro preview`, and `astro build` in `workerd` using the **D1** (`DB`) and **R2** (`MEDIA`) bindings declared in `cloudflare.config.ts` (emulated locally via Miniflare, real Cloudflare D1/R2 in production).
- **Bundled Seed**: `package.json` declares `"emdash": { "seed": "seed/blog-seed.json" }`, which EmDash bundles as `virtual:emdash/seed` and uses for first-run setup.
- **Collections**:
  - `posts`: localized blog articles with `category` and `tag` taxonomies, draft revisions, preview mode, and `hreflang` alternates.
  - `roadmap`: product roadmap (`in-progress`, `up-next`, `exploring`, `not-planned`) rendered on `/roadmap/`, and shipped items (`shipped`) rendered on `/changelog/`.
- **Admin UI**: `/_emdash/admin/` (protect with Cloudflare Access in production). See [docs/EMDASH_SETUP.md](./docs/EMDASH_SETUP.md).

### Design System (`src/styles/global.css`, `src/components/ui/`)

- **Palette**: Navy + Sky Blue OKLCH semantic tokens aligned with `cloudflare-fullstack-boilerplate` (light default + dark mode via `data-theme="dark"`).
- **Typography**: Plus Jakarta Sans (`--font-sans`) + IBM Plex Mono (`--font-mono`).
- **UI Primitives**: `@base-ui/react` wrappers in `src/components/ui/` (`base-nova` conventions). Do not introduce `@radix-ui/*` packages or `asChild` props; use Base UI's `render` prop instead.
- **Icons**: Always use `lucide-react` SVGs with `aria-hidden="true"` for decorative icons — never emojis.

### Analytics & Privacy (`src/components/CookieConsent.astro`, `src/lib/posthog.ts`)

- Both GTM Consent Mode v2 and PostHog start opted out (`opt_out_capturing_by_default: true`, `opt_out_persistence_by_default: true`) until a visitor grants analytics consent.
- Contact form (`/api/contact` + `src/components/ContactForm.tsx`) validates Cloudflare Turnstile tokens when `TURNSTILE_SECRET_KEY` is configured.

### Internationalization (`src/i18n/`)

- 5 locales: `en` (default, unprefixed), `es`, `fr`, `de`, `pt`.
- Translation keys are strictly typed in `src/i18n/types.ts` and implemented in `src/i18n/locales/*.ts`.
- Adding a new UI string requires adding the key to `src/i18n/types.ts` and all 5 locale files.
