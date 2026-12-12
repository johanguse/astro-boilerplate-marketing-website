import satori from "@cf-wasm/satori";
import { SITE } from "@/config";
import { translateFor } from "@/i18n/utils";
import loadGoogleFonts from "../loadGoogleFont";

export default async (post, localeKey, localeConfig) => {
  const t = translateFor(localeKey);
  const { direction } = localeConfig;

  const siteTitle =
    direction === "rtl"
      ? SITE.siteName.split(" ").reverse().join(" ")
      : SITE.siteName;

  const rawTitle = post.title ?? post.data?.title ?? "";
  const rawAuthor = post.author ?? post.data?.author ?? SITE.author;

  const postTitle =
    direction === "rtl"
      ? `${rawTitle}`.split(" ").reverse().join(" ")
      : rawTitle;

  const by = t("by");

  return satori(
    {
      type: "div",
      props: {
        style: {
          background: "#0F172A",
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "48px",
        },
        children: [
          {
            type: "div",
            props: {
              style: {
                background: "#F8FAFC",
                border: "2px solid #E2E8F0",
                borderRadius: "20px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                padding: "56px",
                width: "100%",
                height: "100%",
              },
              children: [
                {
                  type: "div",
                  props: {
                    style: {
                      display: "flex",
                      alignItems: "center",
                      gap: "12px",
                      fontSize: 24,
                      fontWeight: 700,
                      color: "#0369A1",
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                    },
                    children: siteTitle,
                  },
                },
                {
                  type: "p",
                  props: {
                    style: {
                      fontSize: 60,
                      fontWeight: 700,
                      lineHeight: 1.15,
                      color: "#020617",
                      maxHeight: "65%",
                      overflow: "hidden",
                      margin: 0,
                    },
                    children: postTitle,
                  },
                },
                {
                  type: "div",
                  props: {
                    style: {
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      width: "100%",
                      borderTop: "2px solid #E2E8F0",
                      paddingTop: "24px",
                      fontSize: 26,
                      color: "#475569",
                    },
                    children: [
                      {
                        type: "span",
                        props: {
                          children: `${by} ${rawAuthor}`,
                        },
                      },
                      {
                        type: "span",
                        props: {
                          style: { fontWeight: 700, color: "#0F172A" },
                          children: new URL(SITE.website).hostname,
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
    {
      width: 1200,
      height: 630,
      embedFont: true,
      fonts: await loadGoogleFonts(
        postTitle + rawAuthor + siteTitle + by + new URL(SITE.website).hostname,
        localeConfig.googleFontName
      ),
    }
  );
};
