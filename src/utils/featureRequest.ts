export const FEATURE_REQUEST_AREAS = [
  "Platform",
  "AI Workflows",
  "CMS & Content",
  "Integrations",
  "Billing & Auth",
  "Security",
  "Performance",
] as const;

export type FeatureRequestArea = (typeof FEATURE_REQUEST_AREAS)[number];

export const FEATURE_REQUEST_PRIORITIES = [
  {
    value: "nice-to-have",
    label: "Nice to have",
    hint: "Helpful polish, not blocking our workflow.",
  },
  {
    value: "important",
    label: "Important",
    hint: "Would save meaningful time every week.",
  },
  {
    value: "critical",
    label: "Blocker",
    hint: "Preventing adoption or a key workflow today.",
  },
] as const;

export type FeatureRequestPriority =
  (typeof FEATURE_REQUEST_PRIORITIES)[number]["value"];

export interface FeatureRequestData {
  title: string;
  area: FeatureRequestArea;
  priority: FeatureRequestPriority;
  details: string;
  email?: string;
  "cf-turnstile-response": string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateFeatureRequest(input: Record<string, unknown>): {
  success: boolean;
  data?: FeatureRequestData;
  error?: string;
} {
  const title = String(input.title ?? "").trim();
  const area = String(input.area ?? "").trim() as FeatureRequestArea;
  const priority = String(
    input.priority ?? "important"
  ).trim() as FeatureRequestPriority;
  const details = String(input.details ?? "").trim();
  const emailRaw = String(input.email ?? "").trim();
  const token = String(input["cf-turnstile-response"] ?? "").trim();

  if (title.length < 4 || title.length > 150) {
    return {
      success: false,
      error: "Feature title must be between 4 and 150 characters.",
    };
  }

  if (!FEATURE_REQUEST_AREAS.includes(area)) {
    return { success: false, error: "Please select a valid product area." };
  }

  if (!FEATURE_REQUEST_PRIORITIES.some((p) => p.value === priority)) {
    return { success: false, error: "Please select a valid priority." };
  }

  if (details.length < 10 || details.length > 4000) {
    return {
      success: false,
      error: "Please share at least 10 characters explaining your use case.",
    };
  }

  if (emailRaw && (emailRaw.length > 254 || !EMAIL_RE.test(emailRaw))) {
    return { success: false, error: "Please enter a valid email address." };
  }

  if (!token) {
    return { success: false, error: "Security verification is required." };
  }

  return {
    success: true,
    data: {
      title,
      area,
      priority,
      details,
      email: emailRaw || undefined,
      "cf-turnstile-response": token,
    },
  };
}
