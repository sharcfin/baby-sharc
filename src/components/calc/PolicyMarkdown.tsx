import type { ReactNode } from "react";

/** Minimal renderer for the policy's Markdown: headings, paragraphs, lists, tables, bold, italic, code and links. */
const link =
  "font-medium text-foreground underline decoration-border underline-offset-4 hover:decoration-primary";

function inline(text: string, key = 0): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|`(.+?)`|\[(.+?)\]\((.+?)\)|\*(.+?)\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const k = `${key}-${i++}`;
    if (m[1] !== undefined)
      out.push(
        <strong key={k} className="font-semibold text-foreground">
          {inline(m[1], i)}
        </strong>,
      );
    else if (m[2] !== undefined)
      out.push(
        <code key={k} className="rounded bg-surface px-1">
          {m[2]}
        </code>,
      );
    else if (m[3] !== undefined && m[4] !== undefined)
      out.push(
        <a key={k} href={m[4]} className={link} target="_blank" rel="noreferrer">
          {m[3]}
        </a>,
      );
    else if (m[5] !== undefined) out.push(<em key={k}>{m[5]}</em>);
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

const cells = (row: string) =>
  row
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((c) => c.trim());

export function PolicyMarkdown({ source }: { source: string }) {
  const blocks = source.trim().split(/\n\s*\n/);
  return (
    <div className="flex max-w-3xl flex-col gap-4 text-sm text-muted-foreground">
      {blocks.map((b, bi) => {
        const lines = b.split("\n");
        const first = lines[0] ?? "";
        if (first.startsWith("# "))
          return (
            <h1 key={bi} className="text-2xl font-semibold tracking-tight text-foreground">
              {first.slice(2)}
            </h1>
          );
        if (first.startsWith("## "))
          return (
            <h2
              key={bi}
              className="mt-4 border-t border-border pt-6 text-lg font-semibold tracking-tight text-foreground"
            >
              {first.slice(3)}
            </h2>
          );
        if (first.startsWith("- "))
          return (
            <ul key={bi} className="list-disc space-y-1 pl-5">
              {lines.map((l, li) => (
                <li key={li}>{inline(l.slice(2), li)}</li>
              ))}
            </ul>
          );
        if (first.startsWith("|")) {
          const [head = "", , ...body] = lines;
          return (
            <div key={bi} className="overflow-x-auto rounded-lg border border-border">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-surface">
                  <tr>
                    {cells(head).map((c, ci) => (
                      <th key={ci} scope="col" className="px-3 py-2 font-medium text-foreground">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {body.map((r, ri) => (
                    <tr key={ri} className="border-t border-border align-top">
                      {cells(r).map((c, ci) => (
                        <td key={ci} className="px-3 py-2">
                          {inline(c, ci)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        return (
          <p key={bi}>
            {lines.map((l, li) => (
              <span key={li} className={li > 0 ? "block" : undefined}>
                {inline(l, li)}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}
