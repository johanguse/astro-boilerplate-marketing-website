# Cookie Consent, GTM & PostHog Setup Guide

This project integrates GDPR cookie consent (`vanilla-cookieconsent`) with **Google Tag Manager (Consent Mode v2)** and **PostHog** (`posthog-js`), both starting denied/opted out until the visitor grants analytics consent.

## Environment Variables

Configure these in `.env` locally and as GitHub Actions repository variables/secrets for Cloudflare Workers builds (see `.env.example` and `.github/workflows/deploy.yml`):

```bash
PUBLIC_GTM_ID=GTM-XXXXXXX
PUBLIC_POSTHOG_KEY=phc_xxxxxxxxxxxxxxxxxxxxx
PUBLIC_POSTHOG_HOST=https://us.i.posthog.com
```

> `PUBLIC_*` variables are validated via Astro's `env.schema` in `astro.config.ts` (`access: "public", context: "client"`) and inlined at build time. Leave any variable unset to disable that provider completely.

## How Consent Works

1. **Google Tag Manager Consent Mode v2 (`src/layouts/Layout.astro`)**:
   - When `PUBLIC_GTM_ID` is set, `Layout.astro` initializes `gtag("consent", "default", ...)` with `analytics_storage`, `ad_storage`, `ad_user_data`, and `ad_personalization` set to `"denied"` before loading GTM.
2. **PostHog Privacy Defaults (`src/lib/posthog.ts`)**:
   - When `PUBLIC_POSTHOG_KEY` is set, `initPostHog()` initializes PostHog with `opt_out_capturing_by_default: true`, `opt_out_persistence_by_default: true`, and `capture_pageview: "history_change"` (compatible with Astro's `<ClientRouter />`).
   - No `ph_*` cookies or `localStorage` entries are written until the visitor accepts the **Analytics** category.
3. **Consent Synchronization (`src/components/CookieConsent.astro`)**:
   - On first consent, subsequent page loads, and preference changes, `syncAnalyticsConsent()` updates both `gtag("consent", "update", ...)` and `setPostHogConsent(analyticsAccepted)`.
   - Revoking analytics or marketing consent automatically clears `_ga`, `_gid`, `ph_`, `_fbp`, and `_gcl` cookies.
   - Visitors can reopen the preferences modal at any time via the **Cookie Preferences** button (`#manage-cookies-btn`) in the site footer.

## Configuring Google Analytics (GA4) in GTM

1. In [Google Tag Manager](https://tagmanager.google.com/), go to **Tags** → **New** → **Google Tag** (GA4).
2. Enter your GA4 Measurement ID.
3. Set the trigger to **Initialization - All Pages**.
4. Confirm GTM **Consent Overview** is enabled so the tag respects `analytics_storage` updates emitted by `CookieConsent.astro`.
5. Verify with [Google Tag Assistant](https://tagassistant.google.com/) that `analytics_storage` starts `denied` and switches to `granted` after clicking **Accept all**.

## Customizing Categories & Styling

- **Categories & Copy**: Edit `src/components/CookieConsent.astro` (`categories` and `language.translations`).
- **Styling**: Modal colors inherit the OKLCH design system tokens (`--card`, `--foreground`, `--muted-foreground`, `--primary`, `--accent`, `--border`, `--radius`) from `src/styles/global.css` for automatic light/dark mode parity.

## Sending Custom Events

```ts
// GTM dataLayer
window.dataLayer = window.dataLayer || [];
window.dataLayer.push({
  event: "pricing_cta_click",
  plan: "professional",
});

// PostHog (only captures when visitor has opted in to analytics)
import { posthog } from "@/lib/posthog";
posthog.capture("pricing_cta_click", { plan: "professional" });
```

## Resources

- [Google Tag Manager Consent Mode v2](https://developers.google.com/tag-platform/security/guides/consent)
- [PostHog JavaScript SDK](https://posthog.com/docs/libraries/js)
- [vanilla-cookieconsent Documentation](https://cookieconsent.orestbida.com/)
