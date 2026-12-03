import { createFileRoute } from "@tanstack/react-router";
import { PolicyMarkdown } from "@/components/calc/PolicyMarkdown";
import policy from "@/content/privacy-policy.md?raw";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/privacy")({
  staticData: { sitemap: true },
  head: () =>
    pageHead(
      "Data and Security Policy",
      "What the calculator stores on your device, what leaves your browser, your rights, and how to report a security issue.",
      "/privacy",
    ),
  component: Privacy,
});

function Privacy() {
  return <PolicyMarkdown source={policy} />;
}
