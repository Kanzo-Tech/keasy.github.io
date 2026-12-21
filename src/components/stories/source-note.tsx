/**
 * Where a figure comes from, under the figure: the source table with its link, the period it
 * describes, when the file was fetched, and the SQL that turns it into what is drawn. The Zazuko
 * notebooks show the query as a code cell before the chart; here it is folded under it, for the
 * reader who wants to check, and the page reads in plain prose for the one who does not.
 */
export interface Source {
  label: string;
  href: string;
  /** The period the figures describe, as the source states it. */
  reference: string;
  /** When the file was fetched, as `data/stories/<id>/sources.csv` records it with its sha256. */
  retrieved: string;
}

export function SourceNote({ story, sources, query, note }: { story: string; sources: Source[]; query: string; note?: string }) {
  return (
    <div className="text-muted-foreground mt-3 flex flex-col gap-2 text-xs leading-relaxed">
      <p>
        Source:{" "}
        {sources.map((s, i) => (
          <span key={s.href}>
            {i > 0 && " · "}
            <a className="underline underline-offset-2 hover:text-foreground" href={s.href} target="_blank" rel="noreferrer">
              {s.label}
            </a>{" "}
            ({s.reference}, fetched {s.retrieved})
          </span>
        ))}
        . The files, their sha256 and the script that builds these tables are in{" "}
        <a
          className="underline underline-offset-2 hover:text-foreground"
          href={`https://github.com/Kanzo-Tech/keasy.github.io/tree/main/data/stories/${story}`}
          target="_blank"
          rel="noreferrer"
        >
          data/stories/{story}
        </a>
        .{note && <> {note}</>}
      </p>
      <details>
        <summary className="cursor-pointer select-none hover:text-foreground">The query behind this figure</summary>
        <pre className="bg-muted text-foreground mt-2 overflow-x-auto rounded-md p-3 text-[11px] leading-snug">{query}</pre>
      </details>
    </div>
  );
}
