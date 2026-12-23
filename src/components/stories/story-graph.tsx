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
 * on the step's selection. Discover's search and inspector are left out: the story asks the reader
 * to draw around a region, not to look a town up, and the side panel took a quarter of the map. A click or a lasso on the canvas is a clause
 * the step's figures filter by, so the reader can draw around a province's towns and read their sum.
 *
 * Drawn as a map: `x` and `y` are the vertices' own longitude and latitude, the IGN's point for each
 * capital, so the data places the points and nothing simulates. A province sits on its capital city
 * and its edges reach out to its towns. The few towns the IGN marks no capital for have no position;
 * the legend and the counts say so, and nothing guesses one.
 *
 * Colour is the vertex type and size the empty homes, so a town with many empty homes stands out;
 * the label is the INE's name.
 */
export function HousingGraph() {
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
        r="vacant"
        title="name"
        x="longitude"
        y="latitude"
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
