import { createFileRoute, Link } from "@tanstack/react-router";
import { pageHead } from "@/lib/head";
import { APP_NAME } from "@/lib/brand";
import { PRIVACY_POLICY_VERSION, SECURITY_EMAIL } from "@/lib/links";

export const Route = createFileRoute("/privacy")({
  staticData: { sitemap: true },
  head: () =>
    pageHead(
      "Privacy",
      "What this calculator stores, what its hosting and analytics record, and how to reach us.",
      "/privacy",
    ),
  component: Privacy,
});

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-border pt-6">
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      <div className="mt-2 flex max-w-2xl flex-col gap-3 text-sm text-muted-foreground">
        {children}
      </div>
    </section>
  );
}

const ext =
  "font-medium text-foreground underline decoration-border underline-offset-4 hover:decoration-primary";

function Privacy() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Privacy policy</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Version {PRIVACY_POLICY_VERSION}, draft pending legal review. Applies to {APP_NAME}.
        </p>
      </div>

      <Section title="Your numbers">
        <p>
          Your numbers never leave your browser. Everything you type or upload is calculated on this
          device and saved only in this browser's local storage, under keys that start with
          <code className="mx-1">saic:</code>. That storage holds your inputs, your company name and
          your settings, so the tool remembers them between visits. It is strictly necessary for a
          tool you chose to use. Clearing your browser data removes it. We have no server that
          receives it and no account system.
        </p>
      </Section>

      <Section title="Visit statistics">
        <p>
          We use Lovable's built-in analytics. It uses no cookies, stores nothing on your device,
          doesn't keep IP addresses and doesn't identify you. Lovable collects this data for us.{" "}
          <a className={ext} href="https://lovable.dev/privacy" target="_blank" rel="noreferrer">
            Lovable's privacy policy
          </a>{" "}
          explains how it handles it.
        </p>
        <p>
          It records the pages visited, where visitors came from, their country, browser, operating
          system and device type, how long they stay, how fast pages load, errors, which buttons and
          links are clicked, and a few calculator actions (for example that a CSV was imported or a
          summary was copied). Those actions carry only the action name and whether a built-in
          example was in use, never your figures or company name. Error reports carry the error and
          the page address, never your inputs.
        </p>
        <p>
          We record clicks and other actions for every visitor, unless your browser sends a Global
          Privacy Control signal. We count basic visit statistics for every visitor: pages visited,
          time on page, page speed and errors. This uses no cookies and doesn't identify you.
        </p>
        <p>Detailed data is kept for 90 days and daily summaries for a year.</p>
      </Section>

      <Section title="Cookies">
        <p>
          Our hosting provider sets one strictly necessary cookie. It makes sure every page you load
          comes from the same version of the site. It holds no information about you and expires
          within 7 days. Its network may also set a short-lived security cookie that helps block
          automated traffic. This site sets no advertising or tracking cookies and loads no
          third-party fonts or scripts.
        </p>
      </Section>

      <Section title="Who is responsible">
        <p>
          The controller is Sharc (legal entity name and address to be added). Contact:{" "}
          <a className={ext} href={`mailto:${SECURITY_EMAIL}`}>
            {SECURITY_EMAIL}
          </a>
          .
        </p>
      </Section>

      <Section title="Legal basis">
        <p>
          Hosting, security logs, error reports and cookie-free visit statistics rely on our
          legitimate interest in running a secure, working site and understanding how it is used.
          Your figures are not processed by us at all.
        </p>
      </Section>

      <Section title="Processors and transfers">
        <p>
          Lovable hosts the site and runs its analytics and error reporting, with its subprocessors
          listed in Lovable's documentation. They may process data in the United States. The
          transfer safeguard and the retention period for request logs and error reports will be
          stated here once confirmed from Lovable's data processing agreement.
        </p>
      </Section>

      <Section title="Your rights">
        <p>
          You can ask for access to, deletion of, or restriction of data about you, and object to
          its processing, by emailing{" "}
          <a className={ext} href={`mailto:${SECURITY_EMAIL}`}>
            {SECURITY_EMAIL}
          </a>
          . Because visit statistics don't identify anyone, we usually cannot link them to you. You
          can also complain to your local data protection authority.
        </p>
      </Section>

      <Section title="Reporting a security issue">
        <p>
          Email{" "}
          <a className={ext} href={`mailto:${SECURITY_EMAIL}`}>
            {SECURITY_EMAIL}
          </a>{" "}
          with steps to reproduce. Please don't test against other people's data or disrupt the
          site. We aim to reply within 5 business days.
        </p>
      </Section>

      <p className="text-sm">
        <Link to="/about" className={ext}>
          About this tool
        </Link>
      </p>
    </div>
  );
}
