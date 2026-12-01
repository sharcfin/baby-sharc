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
      { property: "og:url", content: path },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: full },
      { name: "twitter:description", content: description },
    ],
    links: [{ rel: "canonical", href: path }],
  };
}
