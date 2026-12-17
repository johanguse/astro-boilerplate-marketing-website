// Consent-gated PostHog analytics for the marketing site.
// Starts opted out (including persistence); CookieConsent.astro opts in/out
// when the visitor grants or revokes the "analytics" category.

import { PUBLIC_POSTHOG_HOST, PUBLIC_POSTHOG_KEY } from "astro:env/client";
import posthog from "posthog-js";

let initialized = false;

export function initPostHog() {
  if (initialized || !PUBLIC_POSTHOG_KEY) return;
  initialized = true;

  posthog.init(PUBLIC_POSTHOG_KEY, {
    api_host: PUBLIC_POSTHOG_HOST,
    ui_host: "https://us.posthog.com",
    person_profiles: "identified_only",
    capture_pageview: "history_change",
    opt_out_capturing_by_default: true,
    opt_out_persistence_by_default: true,
  });
}

export function setPostHogConsent(analyticsAccepted: boolean) {
  if (!initialized) return;
  if (analyticsAccepted) posthog.opt_in_capturing();
  else posthog.opt_out_capturing();
}

export { posthog };
