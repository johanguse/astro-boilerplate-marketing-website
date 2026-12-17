import { SITE } from "@/config";

const APP_BASE = SITE.appUrl.replace(/\/$/, "");

export function appLoginUrl(): string {
  return `${APP_BASE}/login`;
}

export function appSignupUrl(): string {
  return `${APP_BASE}/register`;
}

export function appPlanUrl(
  planId: string,
  billing: "monthly" | "annual"
): string {
  const url = new URL("/register", `${APP_BASE}/`);
  url.searchParams.set("plan", planId);
  url.searchParams.set("billing", billing);
  return url.href;
}
