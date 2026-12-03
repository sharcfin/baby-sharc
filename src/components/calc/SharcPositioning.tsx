import { track } from "@/lib/analytics";
import { useEffect, useState } from "react";
import { CompanyName } from "@/components/calc/AppShell";
import { Button } from "@/components/ui/button";
import {
  beginOverviewVisit,
  POSITIONING,
  saveOverviewPreference,
  SHARC_URL,
} from "@/lib/positioning";

export function OverviewIntro() {
  const [expanded, setExpanded] = useState(true);
  useEffect(() => {
    setExpanded(beginOverviewVisit(window.localStorage));
  }, []);

  return (
    <section aria-labelledby="overview-positioning" className="mb-6 border-b border-border pb-6">
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
        <h1 id="overview-positioning" className="text-2xl font-semibold">
          {POSITIONING.headline}
        </h1>
        <Button
          type="button"
          variant="link"
          className="h-auto p-0"
          aria-expanded={expanded}
          aria-controls="overview-positioning-details"
          onClick={() => {
            const next = !expanded;
            setExpanded(next);
            saveOverviewPreference(window.localStorage, next);
          }}
        >
          {expanded ? "Less" : "More"}
        </Button>
        <CompanyName className="ml-auto" />
      </div>
      <div
        id="overview-positioning-details"
        hidden={!expanded}
        className="mt-3 max-w-3xl space-y-3 text-sm text-muted-foreground"
      >
        <p>{POSITIONING.intro}</p>
        <p>{POSITIONING.privacy}</p>
      </div>
    </section>
  );
}

export function SharcUpgrade({ placement }: { placement: "overview" | "board_summary" }) {
  return (
    <section
      aria-label={POSITIONING.upgradeTitle}
      className="mt-6 break-inside-avoid border-t border-border py-5"
    >
      <h2 className="text-lg font-semibold">{POSITIONING.upgradeTitle}</h2>
      <p className="mt-2 max-w-3xl text-sm text-muted-foreground">{POSITIONING.upgradeBody}</p>
      <Button asChild variant="link" className="mt-3 h-auto p-0">
        <a
          href={SHARC_URL}
          onClick={() => {
            track("project.sharc_upgrade_clicked", { action: placement });
          }}
        >
          {POSITIONING.cta}
        </a>
      </Button>
    </section>
  );
}
