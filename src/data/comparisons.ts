export interface ComparisonRowItem {
  capability: string;
  ours: string | boolean;
  theirs: string | boolean;
  note?: string;
}

export interface ComparisonFaqItem {
  question: string;
  answer: string;
}

export interface ComparisonProfile {
  slug: string;
  competitorName: string;
  category: string;
  tagline: string;
  verdict: string;
  lastChecked: string;
  chooseOursIf: string[];
  chooseTheirsIf: string[];
  rows: ComparisonRowItem[];
  faq: ComparisonFaqItem[];
}

export const COMPARISONS: ComparisonProfile[] = [
  {
    slug: "legacy-headless-cms",
    competitorName: "Legacy Headless CMS + SPA",
    category: "CMS & Edge Architecture",
    tagline:
      "Single-worker Astro 7 + EmDash vs. stitching together a separate hosted CMS and client-side SPA.",
    verdict:
      "Choose an embedded EmDash + Astro Worker when you want zero-JS marketing speed, sub-50ms edge SSR, and one Cloudflare bill instead of juggling webhook rebuilds and multiple SaaS subscriptions.",
    lastChecked: "2026-04-12",
    chooseOursIf: [
      "You want marketing pages, blog, roadmap, and changelog deployed as a single Cloudflare Worker.",
      "You want instant content edits (60s edge cache invalidation) without waiting for CI rebuilds.",
      "You want zero client-side JavaScript on marketing sections and built-in MCP editing for AI agents.",
    ],
    chooseTheirsIf: [
      "Your editorial org already depends on a deeply customized enterprise DAM and multi-brand approval workflow.",
      "You need a legacy plugin marketplace tied to an existing proprietary CMS ecosystem.",
    ],
    rows: [
      {
        capability: "Marketing page client JS",
        ours: "0 KB (static HTML)",
        theirs: "150–400 KB SPA bundle",
      },
      {
        capability: "Content publish latency",
        ours: "< 60s (no rebuild)",
        theirs: "2–8 min CI rebuild",
      },
      {
        capability: "Database & media hosting",
        ours: "Cloudflare D1 + R2 (same Worker)",
        theirs: "Separate third-party CMS + CDN",
      },
      {
        capability: "Full-text search",
        ours: true,
        theirs: "Requires Algolia / add-on",
      },
      {
        capability: "Built-in MCP server for AI agents",
        ours: true,
        theirs: false,
      },
      {
        capability: "Native 5-locale hreflang SEO",
        ours: true,
        theirs: "Paid enterprise tier",
      },
    ],
    faq: [
      {
        question: "Do content updates require a git push or full site rebuild?",
        answer:
          "No. Blog posts, roadmap entries, and changelog updates are edited directly in EmDash at /_emdash/admin and reflected on the edge within 60 seconds.",
      },
      {
        question: "Can we still prerender marketing landing pages?",
        answer:
          "Yes. Astro 7 hybrid rendering prerenders static marketing pages to edge assets while serving EmDash blog, search, roadmap, and changelog routes on demand.",
      },
    ],
  },
  {
    slug: "enterprise-all-in-one-suite",
    competitorName: "Enterprise All-in-One Suite",
    category: "AI SaaS Platform",
    tagline:
      "Transparent credit-based plans with BYOK vs. rigid per-seat enterprise contracts.",
    verdict:
      "Choose transparent usage tiers when you want fast onboarding, predictable monthly/annual pricing, and the option to bring your own OpenAI, Anthropic, or Gemini keys without annual lock-in.",
    lastChecked: "2026-04-12",
    chooseOursIf: [
      "You want to start free in minutes without booking a discovery call.",
      "You want transparent monthly or annual pricing with a 20% yearly discount.",
      "You need Bring Your Own Key (BYOK) support on Business plans for compliance and cost control.",
    ],
    chooseTheirsIf: [
      "You require custom on-premise hardware appliances or legacy ERP connectors.",
      "Procurement requires a multi-year bespoke professional services engagement.",
    ],
    rows: [
      {
        capability: "Self-serve free tier",
        ours: true,
        theirs: false,
      },
      {
        capability: "Transparent public pricing",
        ours: "$0 – $149/mo",
        theirs: "Custom quote only",
      },
      {
        capability: "Bring Your Own AI Key (BYOK)",
        ours: true,
        theirs: false,
      },
      {
        capability: "Cloudflare Access SSO",
        ours: true,
        theirs: true,
      },
      {
        capability: "Public roadmap & changelog",
        ours: true,
        theirs: false,
      },
      {
        capability: "14-day money-back guarantee",
        ours: true,
        theirs: false,
      },
    ],
    faq: [
      {
        question: "Can we switch between monthly and annual billing anytime?",
        answer:
          "Yes. You can upgrade, downgrade, or switch billing cycles directly from your workspace without penalties.",
      },
      {
        question: "Are AI prompts or workspace documents used to train models?",
        answer:
          "Never. Workspace data is processed strictly to fulfill your requested actions and is never used to train third-party foundation models.",
      },
    ],
  },
];

export function comparePath(slug: string): string {
  return `/compare/${slug}/`;
}
