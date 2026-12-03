import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/how-i-built-it")({
  staticData: { sitemap: false },
  beforeLoad: () => {
    throw redirect({ to: "/how-it-was-built", statusCode: 301 });
  },
});
