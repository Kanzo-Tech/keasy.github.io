import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

import { MosaicProvider } from "@kanzo-tech/analytics";
import { attach, type Graph } from "@kanzo-tech/graphar";
import { engine, type Engine } from "@kanzo-tech/mosaic/engine";

/**
 * The story's one engine and its one graph: DuckDB-WASM in the reader's browser, with the GraphAr
 * graph keasy wrote for the story attached to it, as keasy's Discover attaches a graph. Every figure
 * on the page is a query over that graph, so a number is never typed into the page: it is read, from
 * the graph keasy built out of the INE's own files (`infra/dev/examples/<story>` in keasy).
 *
 * The graph is the files under `public/stories/<story>/graph/`, as keasy exported them; nothing on
 * this site rewrites them.
 */
interface Attached {
  readonly engine: Engine;
  readonly graph: Graph;
}

const StoryContext = createContext<Attached | null>(null);

/** The story's engine and graph, for a part that reads the graph itself: the canvas. */
export function useStory(): Attached {
  const attached = useContext(StoryContext);
  if (!attached) throw new Error("useStory must be inside a StoryEngine.");
  return attached;
}

/**
 * One step of a story: its own Mosaic selection over the story's one graph. A step is the unit of
 * "everything filters together": a pick in step 2 narrows step 2's figures and not the reader's
 * place in step 4. Across a step's charts and its canvas, a clause on one type reaches another by
 * the graph's edges, which is why the provider is handed the graph.
 */
export function StoryStep({ children }: { children: ReactNode }) {
  const { engine: e, graph } = useStory();
  return (
    <MosaicProvider engine={e} graph={graph}>
      {children}
    </MosaicProvider>
  );
}

/**
 * Each file of the graph, fetched whole and lent to the engine under its own name. Handing DuckDB
 * the URLs lets it read by range, and GitHub Pages, which serves this site, compresses every file it
 * serves and applies a `Range` to the compressed bytes: the browser cannot inflate a slice of a gzip
 * stream, so the first YAML read was cut mid-line ("expected ':' after a mapping key"). A whole
 * `fetch` is inflated by the browser. The story's graph is a few hundred kilobytes, so reading it
 * whole costs nothing a range would save. What would reverse it: a host that serves the files
 * uncompressed, or a graph large enough that whole reads cost more than the host's compression saves.
 */
async function lend(e: Engine, story: string, url: string, paths: readonly string[]): Promise<string[]> {
  return Promise.all(
    paths.map(async (path) => {
      const name = `${story}/${path}`;
      const response = await fetch(`${url}/${path}`);
      if (!response.ok) throw new Error(`${path}: ${response.status} ${response.statusText}`);
      await e.registerFileBuffer(name, new Uint8Array(await response.arrayBuffer()));
      return name;
    }),
  );
}

let attaching: Promise<Attached> | null = null;

function boot(story: string): Promise<Attached> {
  attaching ??= (async () => {
    const e = await engine();
    // Origin-qualified: DuckDB-WASM resolves a root-relative path in its own filesystem.
    const base = new URL(import.meta.env.BASE_URL.replace(/\/?$/, "/"), location.href);
    const url = new URL(`stories/${story}/graph`, base).href;
    const graph = await attach(e, story, (paths) => lend(e, story, url, paths), {
      entry: "graph.graph.yml",
    });
    return { engine: e, graph };
  })();
  // A failed attach is forgotten, so a reload of the island tries again.
  attaching.catch(() => {
    attaching = null;
  });
  return attaching;
}

export function StoryEngine({ story, children }: { story: string; children: ReactNode }) {
  const [attached, setAttached] = useState<Attached | null>(null);
  const [failed, setFailed] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    boot(story).then(
      (a) => live && setAttached(a),
      (error: unknown) => live && setFailed(error instanceof Error ? error.message : String(error)),
    );
    return () => {
      live = false;
    };
  }, [story]);

  if (failed)
    return <p className="text-destructive text-sm">The graph did not load in this browser: {failed}</p>;
  if (!attached)
    return (
      <p className="text-muted-foreground text-sm" aria-live="polite">
        Loading keasy's graph into your browser…
      </p>
    );
  return <StoryContext.Provider value={attached}>{children}</StoryContext.Provider>;
}
