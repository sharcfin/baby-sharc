import { track } from "@/lib/analytics";
import { useEffect, useState } from "react";
import { CompanyName } from "@/components/calc/AppShell";
import { Button } from "@/components/ui/button";
import {
  beginOverviewVisit,
  POSITIONING,
  saveOverviewPreference,
  SHARC_BOOKING_URL,
  SHARC_INFO_URL,
  SHARC_PROMPT_COPY,
  SHARC_URL,
  sharcUrl,
  type SharcPlacement,
  type SharcPromptKind,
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

export function SharcProductLink({
  placement,
  className = "",
}: {
  placement: SharcPlacement;
  className?: string;
}) {
  return (
    <a
      href={sharcUrl(SHARC_URL, placement)}
      target="_blank"
      rel="noreferrer noopener"
      className={`text-sm text-primary underline-offset-4 hover:underline ${className}`}
      onClick={() => track("project.sharc_upgrade_clicked", { action: placement })}
    >
      {POSITIONING.cta}
    </a>
  );
}

export function SharcLeadActions({
  placement,
  bookingUrl,
  infoUrl,
  plain = false,
}: {
  placement: SharcPlacement;
  bookingUrl: string;
  infoUrl: string;
  plain?: boolean;
}) {
  const book = (
    <a
      href={sharcUrl(bookingUrl, placement)}
      target="_blank"
      rel="noreferrer noopener"
      onClick={() => track("project.sharc_book_clicked", { placement })}
    >
      {POSITIONING.bookCta}
    </a>
  );
  const info = (
    <a
      href={sharcUrl(infoUrl, placement)}
      target="_blank"
      rel="noreferrer noopener"
      onClick={() => track("project.sharc_info_clicked", { placement })}
    >
      {POSITIONING.infoCta}
    </a>
  );

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2 print:block print:space-y-2">
      {plain ? (
        <>
          <p className="text-sm text-primary underline">{book}</p>
          <p className="text-sm text-primary underline">{info}</p>
        </>
      ) : (
        <>
          <Button asChild className="shadow-none">
            {book}
          </Button>
          <Button asChild variant="outline" className="shadow-none">
            {info}
          </Button>
        </>
      )}
    </div>
  );
}

function ConfiguredLeadActions({
  placement,
  plain = false,
}: {
  placement: SharcPlacement;
  plain?: boolean;
}) {
  if (!SHARC_BOOKING_URL || !SHARC_INFO_URL) return null;
  return (
    <SharcLeadActions
      placement={placement}
      bookingUrl={SHARC_BOOKING_URL}
      infoUrl={SHARC_INFO_URL}
      plain={plain}
    />
  );
}

export function SharcUpgrade({
  placement,
  plain = false,
}: {
  placement: SharcPlacement;
  plain?: boolean;
}) {
  return (
    <section
      aria-label={POSITIONING.upgradeTitle}
      className="mt-6 break-inside-avoid border-t border-border py-5"
    >
      <h2 className="text-lg font-semibold">{POSITIONING.upgradeTitle}</h2>
      <p className="mt-2 max-w-3xl text-sm text-muted-foreground">{POSITIONING.upgradeBody}</p>
      <ConfiguredLeadActions placement={placement} plain={plain} />
      <div className="mt-3">
        <SharcProductLink placement={placement} />
      </div>
    </section>
  );
}

export function SharcPrompt({
  kind,
  bookingUrl,
  infoUrl,
  onDismiss,
}: {
  kind: SharcPromptKind;
  bookingUrl: string;
  infoUrl: string;
  onDismiss: () => void;
}) {
  return (
    <section
      aria-label="Sharc follow-up"
      className="no-print mb-6 rounded-lg border border-border bg-surface p-4"
    >
      <div className="flex items-start justify-between gap-4">
        <p className="text-sm font-medium">{SHARC_PROMPT_COPY[kind]}</p>
        <Button type="button" variant="ghost" size="sm" onClick={onDismiss}>
          Dismiss
        </Button>
      </div>
      <SharcLeadActions placement={kind} bookingUrl={bookingUrl} infoUrl={infoUrl} />
    </section>
  );
}

export function ConfiguredSharcPrompt({
  kind,
  onDismiss,
}: {
  kind: SharcPromptKind;
  onDismiss: () => void;
}) {
  if (!SHARC_BOOKING_URL || !SHARC_INFO_URL) return null;
  return (
    <SharcPrompt
      kind={kind}
      bookingUrl={SHARC_BOOKING_URL}
      infoUrl={SHARC_INFO_URL}
      onDismiss={onDismiss}
    />
  );
}
