import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { MosaicProvider } from "@kanzo-tech/analytics";
import { attach, type Graph } from "@kanzo-tech/graphar";
import { engine, type Engine } from "@kanzo-tech/mosaic/engine";

import { t, type Locale } from "@/i18n/ui";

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

/** What a story's parts read: the engine and graph, and the language the page is in. */
interface Story extends Attached {
  readonly locale: Locale;
}

const StoryContext = createContext<Story | null>(null);

/** The story's engine and graph, for a part that reads the graph itself, and its language. */
export function useStory(): Story {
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
async function lend(
  e: Engine,
  story: string,
  url: string,
  paths: readonly string[],
): Promise<string[]> {
  let fetched = 0;
  report({ step: "fetch", done: 0, of: paths.length });
  return Promise.all(
    paths.map(async (path) => {
      const name = `${story}/${path}`;
      const response = await fetch(`${url}/${path}`);
      if (!response.ok)
        throw new Error(`${path}: ${response.status} ${response.statusText}`);
      await e.registerFileBuffer(
        name,
        new Uint8Array(await response.arrayBuffer()),
      );
      report({ step: "fetch", done: ++fetched, of: paths.length });
      return name;
    }),
  );
}

/**
 * Where the boot is, for the loading card: the engine starting, the graph's files arriving (each
 * counted as it lands), then the graph attached. These are the boot's own steps, reported as they
 * happen; nothing on the card is a timer pretending to progress.
 */
export type Stage =
  | { step: "engine" }
  | { step: "fetch"; done: number; of: number }
  | { step: "attach" };
let stage: Stage = { step: "engine" };
const watchers = new Set<(s: Stage) => void>();
function report(next: Stage) {
  stage = next;
  watchers.forEach((w) => w(next));
}

let attaching: Promise<Attached> | null = null;

function boot(story: string): Promise<Attached> {
  attaching ??= (async () => {
    report({ step: "engine" });
    const e = await engine();
    // Origin-qualified: DuckDB-WASM resolves a root-relative path in its own filesystem.
    const base = new URL(
      import.meta.env.BASE_URL.replace(/\/?$/, "/"),
      location.href,
    );
    const url = new URL(`stories/${story}/graph`, base).href;
    const graph = await attach(
      e,
      story,
      async (paths) => {
        const names = await lend(e, story, url, paths);
        report({ step: "attach" });
        return names;
      },
      { entry: "graph.graph.yml" },
    );
    return { engine: e, graph };
  })();
  // A failed attach is forgotten, so a reload of the island tries again.
  attaching.catch(() => {
    attaching = null;
  });
  return attaching;
}

export function StoryEngine({
  story,
  locale,
  children,
}: {
  story: string;
  locale: Locale;
  children: ReactNode;
}) {
  const [attached, setAttached] = useState<Attached | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [now, setNow] = useState<Stage>(stage);

  useEffect(() => {
    watchers.add(setNow);
    return () => void watchers.delete(setNow);
  }, []);

  useEffect(() => {
    let live = true;
    boot(story).then(
      (a) => live && setAttached(a),
      (error: unknown) =>
        live &&
        setFailed(error instanceof Error ? error.message : String(error)),
    );
    return () => {
      live = false;
    };
  }, [story]);

  if (failed)
    return (
      <p className="text-destructive text-sm">
        {t(locale)("story.failed")} {failed}
      </p>
    );
  if (!attached) return <Loading locale={locale} stage={now} />;
  return (
    <StoryContext.Provider value={{ ...attached, locale }}>
      {children}
    </StoryContext.Provider>
  );
}

const STEPS = ["engine", "fetch", "attach"] as const;

/**
 * What the reader sees while the graph loads: the first step's figures as placeholders, so the
 * page does not jump when they arrive, and the boot's three real steps ticking off beside them.
 * The shimmer stops under Reduce Motion.
 */
function Loading({ stage: now, locale }: { stage: Stage; locale: Locale }) {
  const say = t(locale);
  const at = STEPS.indexOf(now.step);
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-live="polite">
      <div className="grid gap-4 sm:grid-cols-3" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <div
            className="bg-card rounded-box flex flex-col gap-3 border p-4"
            key={i}
          >
            <div className="bg-muted h-3 w-2/3 animate-pulse rounded motion-reduce:animate-none" />
            <div className="bg-muted h-8 w-1/2 animate-pulse rounded motion-reduce:animate-none" />
          </div>
        ))}
      </div>
      <ol className="flex flex-col gap-2 text-sm">
        {STEPS.map((s, i) => (
          <li
            className={
              i < at
                ? "text-foreground"
                : i === at
                  ? "text-foreground font-medium"
                  : "text-muted-foreground"
            }
            key={s}
          >
            <span aria-hidden="true" className="inline-block w-5">
              {i < at ? "✓" : i === at ? "•" : ""}
            </span>
            {say(`story.loading.${s}`)}
            {i === at && now.step === "fetch" && now.of > 0 && (
              <span className="text-muted-foreground">
                {" "}
                · {now.done} {say("story.loading.of")} {now.of}{" "}
                {say("story.loading.files")}
              </span>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
