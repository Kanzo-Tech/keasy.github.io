import { Suspense } from "react";

import { useQueryRows } from "@kanzo-tech/analytics";
import type { Pattern } from "@kanzo-tech/graphar";
import { Query, relationOver, type ExprValue } from "@kanzo-tech/mosaic";

import { useStory } from "./story-engine";

/**
 * A figure in running prose, read from the story's graph: the conclusions quote numbers, and a
 * number quoted is still a query, never typed. Unlike a `ChartStat` it filters by nothing, because a
 * conclusion says what the whole graph says, whatever the reader picked above.
 */
export interface ReadProps {
  /** The pattern the figure is over, as a chart takes it. */
  relation: Pattern;
  /** One aggregate over the pattern's rows, as `ChartStat`'s `value`. */
  value: ExprValue;
  format: (n: number) => string;
  /** How the figure is set: a figure in a sentence by default, a headline's when given. */
  className?: string;
}

function Value({ relation, value, format }: ReadProps) {
  const { graph } = useStory();
  const [row] = useQueryRows<{ value: unknown }>(
    Query.from(relationOver(graph, relation).table).select({ value }),
  );
  return <>{format(Number(row?.value ?? 0))}</>;
}

export function Read({
  className = "text-foreground font-medium",
  ...props
}: ReadProps) {
  return (
    <Suspense fallback={<span className="text-muted-foreground">…</span>}>
      <strong className={`${className} tabular-nums`}>
        <Value {...props} />
      </strong>
    </Suspense>
  );
}
