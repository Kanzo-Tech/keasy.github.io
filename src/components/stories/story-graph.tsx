import { useState } from "react";

import { useMosaic } from "@kanzo-tech/analytics";
import {
  GraphCanvas,
  GraphCounts,
  GraphLegend,
  GraphRoot,
  GraphToolbar,
} from "@kanzo-tech/graph";

import { useStory } from "./story-engine";

import { t } from "@/i18n/ui";

/**
 * The story's graph as keasy's Discover draws it: the canvas with its toolbar and legend, full width,
 * on the step's selection. Discover's search and inspector are left out: a story asks the reader to
 * draw around a part of the graph, not to look a vertex up, and the side panel took a quarter of the
 * canvas. A click or a lasso on the canvas is a clause the step's figures filter by.
 *
 * Colour is the vertex type; `r` sizes a vertex by a property and `title` labels it. With `x` and
 * `y` the data place the vertices and nothing simulates; without them the layout does. Each story
 * says at its call why it draws what it draws.
 *
 * Discover's timeline under the canvas (`ChartTimeline` over `verticesOf(graph)`) was here and is
 * not: it counts vertices by year, and a story's years each hold the same vertices, so it drew a
 * flat block that said nothing. A story that places its vertices by year shows time on the canvas
 * itself. What would bring it back: a graph whose vertices are events, unevenly spread in time.
 */
export function StoryGraph({
  r,
  title,
  x,
  y,
}: {
  r?: string;
  title?: string;
  x?: string;
  y?: string;
}) {
  const { engine, graph, locale } = useStory();
  const { selection } = useMosaic();
  const [failure, setFailure] = useState<unknown>(null);
  return (
    <div className="bg-card flex h-[32rem] w-full flex-col overflow-hidden rounded-lg border">
      <GraphRoot
        engine={engine}
        filterBy={selection}
        graph={graph}
        onFailure={setFailure}
        r={r}
        title={title}
        x={x}
        y={y}
      >
        <GraphCanvas className="min-h-0 flex-1">
          <GraphToolbar
            className="absolute end-2 top-2 z-10"
            orientation="vertical"
          />
          <GraphLegend className="absolute start-2 bottom-2 z-10" />
          {failure !== null && (
            <p className="text-muted-foreground absolute inset-0 grid place-items-center p-6 text-center text-sm">
              {t(locale)("story.graph.failed")}{" "}
              {failure instanceof Error ? failure.message : String(failure)}
            </p>
          )}
        </GraphCanvas>
        <footer className="text-muted-foreground border-t px-3 py-1.5 text-xs">
          <GraphCounts />
        </footer>
      </GraphRoot>
    </div>
  );
}
