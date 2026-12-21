/**
 * Where a figure comes from, under the figure: the source table with its link, the period it
 * describes, when the file was fetched, the keasy example that built the graph from it, and what the
 * figure asks of that graph. The Zazuko notebooks show the query as a code cell before the chart;
 * here it is folded under it, for the reader who wants to check, and the page reads in plain prose
 * for the one who does not.
 */
export interface Source {
  label: string;
  href: string;
  /** The period the figures describe, as the source states it. */
  reference: string;
  /** When the file was fetched, as keasy's `fetch.sh` for the story pins it by its sha256. */
  retrieved: string;
}

/** Where keasy's example for a story lives: the fetch with its sha256, the shapes and the mapping. */
const example = (story: string) => `https://github.com/Kanzo-Tech/keasy/tree/main/infra/dev/examples/${story}`;

export function SourceNote({ story, sources, ask, note }: { story: string; sources: Source[]; ask: string; note?: string }) {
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
        . keasy built the graph from them: the files with their sha256, the shapes and the mapping are
        in{" "}
        <a className="underline underline-offset-2 hover:text-foreground" href={example(story)} target="_blank" rel="noreferrer">
          keasy's {story} example
        </a>
        .{note && <> {note}</>}
      </p>
      <details>
        <summary className="cursor-pointer select-none hover:text-foreground">What this figure asks of the graph</summary>
        <pre className="bg-muted text-foreground mt-2 overflow-x-auto rounded-md p-3 text-[11px] leading-snug">{ask}</pre>
      </details>
    </div>
  );
}
