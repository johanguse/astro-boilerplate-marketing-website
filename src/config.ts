export const SITE = {
  website: "https://your-domain.com/", // replace this with your deployed domain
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
  appUrl: "https://app.your-domain.com", // Companion SaaS app URL (e.g. cloudflare-fullstack-boilerplate)
} as const;
