import { track } from "@/lib/analytics";
import { useEffect, useState } from "react";
import { CompanyName } from "@/components/calc/AppShell";
import { Button } from "@/components/ui/button";
import {
  beginOverviewVisit,
  POSITIONING,
  saveOverviewPreference,
  CONTACT_BOOKING_URL,
  CONTACT_INFO_URL,
  CONTACT_PROMPT_COPY,
  CONTACT_URL,
  contactUrl,
  type ContactPlacement,
  type ContactPromptKind,
} from "@/lib/positioning";

export function OverviewIntro() {
  const [expanded, setExpanded] = useState(true);
  useEffect(() => {
    setExpanded(beginOverviewVisit(window.localStorage));
  }, []);

  return (
    <section aria-labelledby="overview-positioning" className="mb-6 border-b border-border pb-6">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-3">
        <h1 id="overview-positioning" className="min-w-0 text-2xl font-semibold leading-tight">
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
        <CompanyName className="col-span-2" />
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

export function ContactProductLink({
  placement,
  className = "",
}: {
  placement: ContactPlacement;
  className?: string;
}) {
  return (
    <a
      href={contactUrl(CONTACT_URL, placement)}
      target="_blank"
      rel="noreferrer noopener"
      className={`text-sm text-primary underline-offset-4 hover:underline ${className}`}
      onClick={() => track("project.sharc_upgrade_clicked", { action: placement })}
    >
      {POSITIONING.cta}
    </a>
  );
}

export function ContactLeadActions({
  placement,
  bookingUrl,
  infoUrl,
  plain = false,
}: {
  placement: ContactPlacement;
  bookingUrl: string;
  infoUrl: string;
  plain?: boolean;
}) {
  const book = (
    <a
      href={contactUrl(bookingUrl, placement)}
      target="_blank"
      rel="noreferrer noopener"
      onClick={() => track("project.sharc_book_clicked", { placement })}
    >
      {POSITIONING.bookCta}
    </a>
  );
  const info = (
    <a
      href={contactUrl(infoUrl, placement)}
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
  placement: ContactPlacement;
  plain?: boolean;
}) {
  if (!CONTACT_BOOKING_URL || !CONTACT_INFO_URL) return null;
  return (
    <ContactLeadActions
      placement={placement}
      bookingUrl={CONTACT_BOOKING_URL}
      infoUrl={CONTACT_INFO_URL}
      plain={plain}
    />
  );
}

export function BookingCta({
  placement,
  plain = false,
}: {
  placement: ContactPlacement;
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
    </section>
  );
}

export function ContactPrompt({
  kind,
  bookingUrl,
  infoUrl,
  onDismiss,
}: {
  kind: ContactPromptKind;
  bookingUrl: string;
  infoUrl: string;
  onDismiss: () => void;
}) {
  return (
    <section
      aria-label="Talk with Sheena"
      className="no-print mb-6 rounded-lg border border-border bg-surface p-4"
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4">
        <p className="min-w-0 text-sm font-medium">{CONTACT_PROMPT_COPY[kind]}</p>
        <Button type="button" variant="ghost" size="sm" onClick={onDismiss}>
          Dismiss
        </Button>
      </div>
      <ContactLeadActions placement={kind} bookingUrl={bookingUrl} infoUrl={infoUrl} />
    </section>
  );
}

export function ConfiguredSharcPrompt({
  kind,
  onDismiss,
}: {
  kind: ContactPromptKind;
  onDismiss: () => void;
}) {
  if (!CONTACT_BOOKING_URL || !CONTACT_INFO_URL) return null;
  return (
    <ContactPrompt
      kind={kind}
      bookingUrl={CONTACT_BOOKING_URL}
      infoUrl={CONTACT_INFO_URL}
      onDismiss={onDismiss}
    />
  );
}
