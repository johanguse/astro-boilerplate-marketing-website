import { Resvg } from "@cf-wasm/resvg";
import type { LocaleKey, LocaleProfile } from "@/i18n/config";
import type { BlogPost } from "@/lib/blogTypes";
import postOgImage from "./og-templates/post";
import siteOgImage from "./og-templates/site";

function svgBufferToPngBuffer(svg: string): Uint8Array<ArrayBuffer> {
  const resvg = new Resvg(svg);
  const pngData = resvg.render();
  return new Uint8Array(pngData.asPng());
}

export async function generateOgImageForPost(
  post: BlogPost,
  localeKey: LocaleKey,
  localeConfig: LocaleProfile
) {
  const svg = await postOgImage(post, localeKey, localeConfig);
  return svgBufferToPngBuffer(svg);
}

export async function generateOgImageForSite(
  localKey: LocaleKey,
  localeConfig: LocaleProfile
) {
  const svg = await siteOgImage(localKey, localeConfig);
  return svgBufferToPngBuffer(svg);
}
