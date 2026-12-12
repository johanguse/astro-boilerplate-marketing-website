# Design System

This marketing boilerplate shares its visual language and component architecture with `cloudflare-fullstack-boilerplate` so visitors experience a seamless transition from marketing pages to the SaaS application.

Visit `/design-system/` in development to preview tokens and components live.

## Color Tokens (OKLCH)

Defined in `src/styles/global.css` using `@theme inline` for Tailwind CSS v4:

| Token                | Light Mode                             | Dark Mode                              | Usage                                     |
| :------------------- | :------------------------------------- | :------------------------------------- | :---------------------------------------- |
| `--background`       | `oklch(0.984 0.003 247.9)` (Slate-50)  | `oklch(0.129 0.021 264.7)` (Slate-950) | Page canvas                               |
| `--card`             | `oklch(1 0 0)` (White)                 | `oklch(0.185 0.026 264.7)` (Slate-900) | Elevated surfaces                         |
| `--foreground`       | `oklch(0.145 0.028 261.5)` (Slate-950) | `oklch(0.984 0.003 247.9)` (Slate-50)  | Primary copy                              |
| `--muted-foreground` | `oklch(0.446 0.03 256.8)` (Slate-600)  | `oklch(0.704 0.022 261.3)` (Slate-400) | Secondary copy (WCAG AA >= 4.5:1)         |
| `--primary`          | `oklch(0.208 0.042 265.755)` (Navy)    | `oklch(0.94 0.007 247.9)`              | Primary buttons & dark CTA panels         |
| `--accent`           | `oklch(0.488 0.144 248.5)` (Sky-700)   | `oklch(0.715 0.143 240)` (Sky-400)     | Interactive highlights, links, focus ring |
| `--border`           | `oklch(0.91 0.009 247.9)` (Slate-200)  | `oklch(1 0 0 / 12%)`                   | Hairline borders                          |

## Typography

- **Sans / Headings**: `Plus Jakarta Sans` (`--font-sans`, `--font-heading`)
- **Monospace**: `IBM Plex Mono` (`--font-mono`) for eyebrow labels, counts, dates, and code snippets
- **Numeric alignment**: `tabular-nums` applied on metrics and pricing figures

## Component Architecture (`base-nova`)

- Interactive primitives in `src/components/ui/` are built on **`@base-ui/react`** (`render` prop composition instead of Radix `asChild`).
- Static marketing sections in `src/components/sections/` render pure Astro HTML/CSS with zero client hydration.
- Icons use `lucide-react` SVGs with `aria-hidden="true"` when paired with visible labels.
- Motion and transitions respect `@media (prefers-reduced-motion: reduce)`.
