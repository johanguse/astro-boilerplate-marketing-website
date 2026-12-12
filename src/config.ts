export const SITE = {
  website: "https://cfstack.fans/", // Production marketing website domain
  siteName: "CloudScale AI",
  author: "Johan Guse",
  profile: "https://github.com/johanguse",
  ogImage: "og-image.jpg",
  lightAndDarkMode: true,
  postPerIndex: 4,
  postPerPage: 6,
  scheduledPostMargin: 15 * 60 * 1000, // 15 minutes
  showArchives: true,
  showBackButton: true,
  dynamicOgImage: true,
  lang: "en",
  timezone: "UTC", // Default global timezone (IANA format)
  appUrl: "https://app.cfstack.fans", // Companion SaaS app URL (cloudflare-fullstack-boilerplate)
} as const;
