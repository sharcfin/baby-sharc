import shareAsset from "@/assets/baby-sharc-share.png.asset.json";

const SITE_URL = "https://baby-sharc-adventure.lovable.app";
const SHARE_IMAGE_URL = new URL(shareAsset.url, SITE_URL).href;

export const APP_NAME = "SaaS + AI Efficiency Calculator";

/** Per-route head tags: title, description, Open Graph, Twitter, canonical. */
export function pageHead(title: string, description: string, path: string) {
  const full = path === "/" ? `${APP_NAME} | Sheena Weinberg` : `${title} | ${APP_NAME}`;
  return {
    meta: [
      { title: full },
      { name: "description", content: description },
      { property: "og:title", content: full },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: new URL(path, SITE_URL).href },
      { property: "og:image", content: SHARE_IMAGE_URL },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "baby sharc, SaaS + AI Efficiency Calculator" },
      { name: "twitter:image", content: SHARE_IMAGE_URL },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: full },
      { name: "twitter:description", content: description },
    ],
    links: [{ rel: "canonical", href: new URL(path, SITE_URL).href }],
  };
}
