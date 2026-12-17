import satori from "@cf-wasm/satori";
import { SITE } from "@/config";
import { translateFor } from "@/i18n/utils";
import loadGoogleFonts from "../loadGoogleFont";

export default async (localKey, localeConfig) => {
  const t = translateFor(localKey);

  const siteTitle =
    localeConfig.direction === "rtl"
      ? t("site.title").split(" ").reverse().join(" ")
      : t("site.title");

  const siteDesc =
    localeConfig.direction === "rtl"
      ? t("site.desc").split(" ").reverse().join(" ")
      : t("site.desc");

  const host = new URL(SITE.website).hostname;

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
                      fontSize: 24,
                      fontWeight: 700,
                      color: "#0369A1",
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                    },
                    children: SITE.siteName,
                  },
                },
                {
                  type: "div",
                  props: {
                    style: {
                      display: "flex",
                      flexDirection: "column",
                      gap: "20px",
                    },
                    children: [
                      {
                        type: "p",
                        props: {
                          style: {
                            fontSize: 64,
                            fontWeight: 700,
                            lineHeight: 1.12,
                            color: "#020617",
                            margin: 0,
                          },
                          children: siteTitle,
                        },
                      },
                      {
                        type: "p",
                        props: {
                          style: {
                            fontSize: 28,
                            lineHeight: 1.45,
                            color: "#475569",
                            margin: 0,
                          },
                          children: siteDesc,
                        },
                      },
                    ],
                  },
                },
                {
                  type: "div",
                  props: {
                    style: {
                      display: "flex",
                      justifyContent: "flex-end",
                      width: "100%",
                      borderTop: "2px solid #E2E8F0",
                      paddingTop: "24px",
                      fontSize: 26,
                      fontWeight: 700,
                      color: "#0F172A",
                    },
                    children: host,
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
        SITE.siteName + siteTitle + siteDesc + host,
        localeConfig.googleFontName
      ),
    }
  );
};
