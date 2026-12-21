import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

import { MosaicProvider } from "@kanzo-tech/analytics";
import { engine, type Engine } from "@kanzo-tech/mosaic/engine";

/**
 * The story's one engine: DuckDB-WASM in the reader's browser, with the story's Parquet files read
 * from this site and the views its steps chart. Every figure on the page is a query over these, so
 * a number is never typed into the page: it is read, from the tables `data/stories/<id>/build.sql`
 * wrote from the INE's own files.
 *
 * `statements` are plain SQL so that the page can show each one beside the chart that reads it.
 */
export interface StoryTable {
  name: string;
  /** The Parquet file under `public/`, without the base path. */
  file: string;
}

const EngineContext = createContext<Engine | null>(null);

/**
 * One step of a story: its own Mosaic selection over the story's one engine. A clause names its
 * column, not its table, so one selection over steps that read different tables would put a
 * province's filter on the cities; a step is the unit of "everything filters together".
 */
export function StoryStep({ children }: { children: ReactNode }) {
  const e = useContext(EngineContext);
  if (!e) throw new Error("StoryStep must be inside a StoryEngine.");
  return <MosaicProvider engine={e}>{children}</MosaicProvider>;
}

let booting: Promise<Engine> | null = null;

function boot(tables: StoryTable[], statements: string[]): Promise<Engine> {
  booting ??= (async () => {
    const e = await engine();
    const signal = new AbortController().signal;
    const base = new URL(import.meta.env.BASE_URL.replace(/\/?$/, "/"), location.href);
    for (const t of tables) {
      const url = new URL(t.file.replace(/^\//, ""), base).href;
      await e.query(`CREATE OR REPLACE TABLE ${t.name} AS FROM read_parquet('${url}')`, { signal });
    }
    for (const s of statements) await e.query(s, { signal });
    return e;
  })();
  return booting;
}

export function StoryEngine({
  tables,
  statements,
  children,
}: {
  tables: StoryTable[];
  statements: string[];
  children: ReactNode;
}) {
  const [booted, setBooted] = useState<Engine | null>(null);
  const [failed, setFailed] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    boot(tables, statements).then(
      (e) => live && setBooted(e),
      (error: unknown) => live && setFailed(String(error)),
    );
    return () => {
      live = false;
    };
  }, [tables, statements]);

  if (failed)
    return (
      <p className="text-destructive text-sm">
        The data did not load in this browser: {failed}
      </p>
    );
  if (!booted)
    return (
      <p className="text-muted-foreground text-sm" aria-live="polite">
        Loading the INE's tables into your browser…
      </p>
    );
  return <EngineContext.Provider value={booted}>{children}</EngineContext.Provider>;
}
