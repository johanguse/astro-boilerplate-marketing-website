export interface PlanDefinition {
  id: "free" | "starter" | "pro" | "business";
  name: string;
  description: string;
  badge?: string;
  popular?: boolean;
  monthlyUsd: number;
  annualMonthlyUsd: number;
  cta: string;
  inclusions: string[];
}

export interface ComparisonRow {
  label: string;
  cells: Array<string | boolean>;
}

export interface ComparisonGroup {
  title: string;
  rows: ComparisonRow[];
}

export const YEARLY_SAVING_PERCENT = 20;

export const PLANS: PlanDefinition[] = [
  {
    id: "free",
    name: "Free",
    description: "Explore the platform with core AI workflows on one project.",
    monthlyUsd: 0,
    annualMonthlyUsd: 0,
    cta: "Start Free",
    inclusions: [
      "10 AI credits / month",
      "1 workspace project",
      "1 team seat",
      "1 GB R2 asset storage",
      "Document intelligence",
    ],
  },
  {
    id: "starter",
    name: "Starter",
    description: "For solo builders and small teams shipping weekly releases.",
    monthlyUsd: 19,
    annualMonthlyUsd: 15,
    cta: "Choose Starter",
    inclusions: [
      "1,000 AI credits / month",
      "3 workspace projects",
      "Up to 3 team seats",
      "10 GB R2 asset storage",
      "Document intelligence & content generation",
      "Email support",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    description:
      "Full AI automation, edge analytics, and API access for teams.",
    badge: "Most Popular",
    popular: true,
    monthlyUsd: 49,
    annualMonthlyUsd: 39,
    cta: "Start Pro Trial",
    inclusions: [
      "5,000 AI credits / month",
      "10 workspace projects",
      "Up to 10 team seats",
      "50 GB R2 asset storage",
      "Real-time analytics & webhooks",
      "REST API & MCP server access",
    ],
  },
  {
    id: "business",
    name: "Business",
    description: "Unlimited scale, BYOK AI providers, SSO, and SLA guarantees.",
    monthlyUsd: 149,
    annualMonthlyUsd: 119,
    cta: "Contact Sales",
    inclusions: [
      "25,000 AI credits / month",
      "Unlimited workspace projects",
      "Unlimited team seats",
      "500 GB R2 asset storage",
      "Bring Your Own API Key (BYOK)",
      "Cloudflare Access SSO & priority SLA",
    ],
  },
];

export const COMPARISON_GROUPS: ComparisonGroup[] = [
  {
    title: "Usage & Limits",
    rows: [
      {
        label: "Monthly AI credits",
        cells: ["10", "1,000", "5,000", "25,000"],
      },
      {
        label: "Projects",
        cells: ["1", "3", "10", "Unlimited"],
      },
      {
        label: "Team seats",
        cells: ["1", "3", "10", "Unlimited"],
      },
      {
        label: "R2 storage",
        cells: ["1 GB", "10 GB", "50 GB", "500 GB"],
      },
    ],
  },
  {
    title: "Platform Capabilities",
    rows: [
      {
        label: "Document intelligence",
        cells: [true, true, true, true],
      },
      {
        label: "AI content generation",
        cells: [false, true, true, true],
      },
      {
        label: "Real-time edge analytics",
        cells: [false, false, true, true],
      },
      {
        label: "REST API & EmDash MCP access",
        cells: [false, false, true, true],
      },
      {
        label: "Bring Your Own Key (OpenAI / Anthropic / Gemini)",
        cells: [false, false, false, true],
      },
    ],
  },
  {
    title: "Security & Support",
    rows: [
      {
        label: "Role-based access control (RBAC)",
        cells: [false, true, true, true],
      },
      {
        label: "Cloudflare Access SSO & audit logs",
        cells: [false, false, false, true],
      },
      {
        label: "Support response",
        cells: ["Community", "Email (48h)", "Priority (24h)", "Dedicated SLA"],
      },
    ],
  },
];

export function formatUsd(amount: number): string {
  return `$${amount}`;
}
