import type { APIRoute } from "astro";
import { SITE } from "@/config";
import {
  COMPARISON_GROUPS,
  formatUsd,
  PLANS,
  YEARLY_SAVING_PERCENT,
} from "@/data/plans";

export const prerender = true;

function buildPricingMarkdown(): string {
  const planBlocks = PLANS.map((plan) => {
    const monthly = formatUsd(plan.monthlyUsd);
    const annualPerMonth = formatUsd(plan.annualMonthlyUsd);
    const annualTotal = formatUsd(plan.annualMonthlyUsd * 12);
    const priceLine =
      plan.monthlyUsd === 0
        ? "Free forever ($0/month)"
        : `${monthly}/month (billed monthly) | ${annualPerMonth}/month (${annualTotal}/year, saving ${YEARLY_SAVING_PERCENT}%)`;

    return [
      `## ${plan.name}${plan.popular ? " (Most Popular)" : ""}`,
      `- Summary: ${plan.description}`,
      `- Price: ${priceLine}`,
      "- Included:",
      ...plan.inclusions.map((item) => `  - ${item}`),
    ].join("\n");
  }).join("\n\n");

  const comparisonTables = COMPARISON_GROUPS.map((group) => {
    const header = `| ${group.title} | ${PLANS.map((p) => p.name).join(" | ")} |`;
    const divider = `| --- | ${PLANS.map(() => "---").join(" | ")} |`;
    const rows = group.rows.map((row) => {
      const cells = row.cells.map((cell) =>
        typeof cell === "string" ? cell : cell ? "Yes" : "No"
      );
      return `| ${row.label} | ${cells.join(" | ")} |`;
    });
    return [header, divider, ...rows].join("\n");
  }).join("\n\n");

  return `# Pricing — ${SITE.siteName}

Source: ${new URL("/pricing/", SITE.website).href}

${SITE.siteName} offers transparent monthly and annual subscription tiers designed to scale from solo builders to enterprise teams. Annual billing saves ${YEARLY_SAVING_PERCENT}% across all paid tiers.

${planBlocks}

## Plan Comparison

${comparisonTables}

## Related Links

- Interactive pricing page: ${new URL("/pricing/", SITE.website).href}
- Competitor comparisons: ${new URL("/compare/", SITE.website).href}
- Product roadmap: ${new URL("/roadmap/", SITE.website).href}
- Changelog: ${new URL("/changelog/", SITE.website).href}
- Contact sales: ${new URL("/contact/", SITE.website).href}
`;
}

export const GET: APIRoute = () =>
  new Response(buildPricingMarkdown(), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
