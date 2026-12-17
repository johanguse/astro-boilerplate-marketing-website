import type { PortableTextBlock } from "@portabletext/types";
import type { ImageValue } from "emdash";
import type { LocaleKey } from "@/i18n/config";

export interface BlogMedia {
  id?: string;
  src: string;
  alt?: string;
  width?: number;
  height?: number;
  mimeType?: string;
  /** Original EmDash image value for `<Image />` component. */
  value?: ImageValue;
}

export interface BlogTerm {
  id: string;
  slug: string;
  label: string;
  description?: string;
  count?: number;
}

export interface BlogPost {
  id: string;
  slug: string;
  locale: LocaleKey;
  title: string;
  description: string;
  content: PortableTextBlock[];
  featuredImage?: BlogMedia;
  author: string;
  pubDatetime: Date;
  modDatetime?: Date;
  timezone?: string;
  featured: boolean;
  canonicalUrl?: string;
  categories: BlogTerm[];
  tags: BlogTerm[];
}

export interface BlogPagination<T> {
  data: T[];
  currentPage: number;
  lastPage: number;
  total: number;
  start: number;
  end: number;
  size: number;
  url: {
    current: string;
    prev?: string;
    next?: string;
  };
}

export interface BlogTranslationLink {
  locale: LocaleKey;
  slug: string;
  href: string;
}

export interface BlogSearchHit {
  post: BlogPost;
  /** Sanitized HTML snippet from EmDash FTS5, when available. */
  snippetHtml?: string;
}

export interface BlogSitemapUrl {
  loc: string;
  lastmod?: Date;
  alternates?: Array<{ hreflang: string; href: string }>;
}
