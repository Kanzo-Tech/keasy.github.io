import type { ReactNode } from "react";

import {
  ChartAxisX,
  ChartAxisY,
  ChartBarX,
  ChartBarY,
  ChartDot,
  ChartHighlight,
  ChartIntervalXY,
  ChartRoot,
  ChartStat,
  ChartToggleX,
  ChartToggleY,
} from "@kanzo-tech/analytics";
import type { Pattern } from "@kanzo-tech/graphar";
import { column, count, sql, sum } from "@kanzo-tech/mosaic";
import { StatLabel, StatRoot } from "@kanzo-tech/ui";

import { SourceNote, type Source } from "./source-note";
import { StoryEngine, StoryStep } from "./story-engine";
import { HousingGraph } from "./story-graph";
import { Read } from "./story-read";
import SHAPES from "../../../public/stories/housing/graph/shapes.shex?raw";

import MAPPING from "@/content/stories/housing/mapping.fossil?raw";
import type { Locale } from "@/i18n/ui";

// MAPPING is the program keasy ran, copied from keasy's infra/dev/examples/housing/mapping.fossil;
// SHAPES is what it read, as the graph itself carries it (graph.graph.yml's extra_info).

// The housing story: if millions of homes stand empty, why is it so hard to find one? Four steps,
// each read from the graph keasy built out of the INE's and the IGN's own tables
// (`infra/dev/examples/housing` in keasy), then what the data do not say, what we think, and how we
// know.
//
// This file is the story's shape: what each step reads and draws. Its words are in one file per
// language, `housing.en.tsx` and `housing.es.tsx`, which hand this a `HousingCopy`. The prose
// carries no figure of its own; every number is a `Read`, a `ChartStat` or a mark, so it is the
// query's. What a sentence says in words is checked in `data/stories/housing/checks.sql`, which fails
// when the graph stops saying it. What would reverse the split: a third language, where the copy
// would want a catalogue instead of a file each.

export const STORY = "housing";

// The patterns the steps read, keasy's way: a chart reads a type of the graph, and its fields are
// the pattern's variable and the type's property, `town.vacant`. A pattern's `where` is SQL over the
// type's own columns.
export const PROVINCES: Pattern = [{ as: "province", type: "Province" }];
export const TOWNS: Pattern = [{ as: "town", type: "Municipality" }];
/** The towns of over 10,000 people where the INE measures rent: none in the Basque Country or Navarre. */
export const RENT_TOWNS: Pattern = [
  { as: "town", type: "Municipality", where: "rentIndex IS NOT NULL" },
];
export const RENT_ROSE: Pattern = [
  { as: "town", type: "Municipality", where: "rentIndex >= 130" },
];
/** The towns where the census publishes households by tenure: capitals and towns of over 50,000. */
export const TENURE_TOWNS: Pattern = [
  { as: "town", type: "Municipality", where: "rentedHouseholds IS NOT NULL" },
];
export const BIG_CITIES: Pattern = [
  { as: "town", type: "Municipality", where: "dwellings >= 150000" },
];
export const POOREST: Pattern = [
  { as: "town", type: "Municipality", where: "householdIncome < 30000" },
];
export const RICHEST: Pattern = [
  { as: "town", type: "Municipality", where: "householdIncome >= 45000" },
];
export const ONE_PROVINCE = (name: string): Pattern => [
  { as: "province", type: "Province", where: `name = '${name}'` },
];
export const ONE_CITY = (name: string): Pattern => [
  { as: "town", type: "Municipality", where: `name = '${name}'` },
];

const field = (as: string, property: string) => column(`${as}.${property}`);
/** The share of the homes empty, over every row kept. */
export const share = (as: string) =>
  sql`100.0 * ${sum(field(as, "vacant"))} / ${sum(field(as, "dwellings"))}`;
/** The share of one row's homes empty. */
const emptyPct = (as: string) =>
  sql`100.0 * ${field(as, "vacant")} / ${field(as, "dwellings")}`;
/** Empty homes for every 100 households that rent, over every row kept. */
export const perHundredRenting = sql`100.0 * ${sum(field("town", "vacant"))} / ${sum(field("town", "rentedHouseholds"))}`;
/** Empty homes for each tourist flat, over every row kept. */
export const perTouristFlat = sql`${sum(field("town", "vacant"))} / ${sum(field("town", "touristDwellings"))}`;
/**
 * A town's income band, by the mean net income of its households in thousands of euros: under 30,
 * then every 5 to 45 and over. Round bands rather than quintiles, because a reader can say what
 * "under €30,000" means and cannot say where a quintile starts; and a band is a column of the row,
 * so a pick on it is a clause the step's figures filter by. What would reverse it: a chart that
 * needs equal numbers of towns per bar.
 */
const incomeBand = sql`least(greatest(floor(${field("town", "householdIncome")} / 5000) * 5, 25), 45)`;
/** A band's label on the axis: the same in both languages, `< 30`, `30–35` … `≥ 45`. */
const band = (lower: number) =>
  lower <= 25 ? "< 30" : lower >= 45 ? "≥ 45" : `${lower}–${lower + 5}`;

// What each step asks of the graph, shown under its chart. The pattern is what the chart reads;
// the SQL is what the figures compute over it.
const ASKS = {
  stock: `MATCH (province:Province)
SUM(province.vacant), 100 * SUM(province.vacant) / SUM(province.dwellings)`,
  graph: `MATCH (town:Municipality)-[:containedInPlace]->(province:Province)
x = longitude, y = latitude; the figures sum town.vacant over what is selected`,
  income: `MATCH (town:Municipality)
x = town.householdIncome in bands of 5,000, y = 100 * SUM(town.vacant) / SUM(town.dwellings)`,
  renting: `MATCH (town:Municipality WHERE rentedHouseholds IS NOT NULL)
100 * SUM(town.vacant) / SUM(town.rentedHouseholds); bars: the cities of over 150,000 homes`,
  rentTowns: `MATCH (town:Municipality WHERE rentIndex IS NOT NULL)
x = town.rentIndex, y = 100 * town.vacant / town.dwellings`,
};

/** How a figure is written in each language: `12,3 %` in Spanish, `12.3%` in English. */
export function formats(locale: Locale) {
  const tag = locale === "es" ? "es-ES" : "en-GB";
  const space = locale === "es" ? "\u00a0" : "";
  return {
    pct: (n: number) =>
      `${n.toLocaleString(tag, { maximumFractionDigits: 1 })}${space}%`,
    whole: (n: number) => Math.round(n).toLocaleString(tag),
    one: (n: number) =>
      n.toLocaleString(tag, {
        maximumFractionDigits: 1,
        minimumFractionDigits: 1,
      }),
  };
}

export interface HousingSources {
  census: Source;
  tenure: Source;
  income: Source;
  rent: Source;
  tourist: Source;
  places: Source;
}

interface Figures<K extends string> {
  figures: Record<K, string>;
}

/** Everything the story says, in one language. A sentence that quotes a figure holds a `Read`. */
export interface HousingCopy {
  sources: HousingSources;
  hero: Figures<"share" | "occasional"> & {
    headline: ReactNode;
    body: ReactNode;
    note: string;
  };
  myth: Figures<"towns" | "vacant" | "share"> & {
    kicker: string;
    quote: string;
    title: ReactNode;
    body: ReactNode;
    note: string;
  };
  income: Figures<"towns" | "vacant" | "share"> & {
    kicker: string;
    title: ReactNode;
    body: ReactNode;
    axis: { x: string; y: string };
    note: string;
  };
  renting: Figures<"vacant" | "renting" | "per100"> & {
    kicker: string;
    title: ReactNode;
    body: ReactNode;
    axis: string;
    note: string;
  };
  rent: Figures<"towns" | "vacant" | "share" | "occasional"> & {
    kicker: string;
    title: ReactNode;
    body: ReactNode;
    axis: { x: string; y: string };
    note: string;
  };
  /** Each one may quote a figure, so the box sits in a step's provider like the steps do. */
  limits: { title: string; items: ReactNode[] };
  opinion: { kicker: string; title: string; body: ReactNode };
  how: {
    kicker: string;
    title: string;
    body: ReactNode;
    mapping: string;
    shapes: string;
    recorded: string;
    gave: { title: string; lead: string; items: ReactNode[] };
  };
}

function Step({
  n,
  kicker,
  quote,
  title,
  children,
}: {
  n?: number;
  kicker: string;
  /** What the step answers, said before its title does. */
  quote?: string;
  title: ReactNode;
  children: ReactNode;
}) {
  // The title is inside the step's provider too: a headline quotes figures, and a figure is a query.
  return (
    <StoryStep>
      <section className="flex flex-col gap-4 border-t pt-10" data-step={n}>
        <p className="text-primary text-sm font-medium tracking-wide uppercase">
          {n !== undefined && <>{n} · </>}
          {kicker}
        </p>
        {quote && (
          <p className="font-display text-muted-foreground text-xl italic">
            {quote}
          </p>
        )}
        <h2 className="font-display text-3xl tracking-tight text-balance md:text-4xl">
          {title}
        </h2>
        {children}
      </section>
    </StoryStep>
  );
}

/** The step's lead paragraph. */
export function Lead({ children }: { children: ReactNode }) {
  return (
    <p className="text-muted-foreground max-w-2xl text-lg leading-relaxed">
      {children}
    </p>
  );
}

/** A figure set large inside a headline: the number is the claim, so it is the query's too. */
export function Big(props: Omit<Parameters<typeof Read>[0], "className">) {
  return <Read className="text-primary" {...props} />;
}

function Figure({ label, children }: { label: string; children: ReactNode }) {
  return (
    <StatRoot className="bg-card rounded-box border p-4">
      <StatLabel>{label}</StatLabel>
      {children}
    </StatRoot>
  );
}

const asset = (path: string) =>
  `${import.meta.env.BASE_URL.replace(/\/?$/, "/")}${path}`;

/** A program the graph was built from, folded under the video as the steps fold their asks. */
function Program({ label, source }: { label: string; source: string }) {
  return (
    <details className="text-xs">
      <summary className="text-muted-foreground hover:text-foreground cursor-pointer select-none">
        {label}
      </summary>
      <pre className="bg-muted text-foreground mt-2 overflow-x-auto rounded-md p-3 text-[11px] leading-snug">
        {source}
      </pre>
    </details>
  );
}

export function HousingStory({
  copy,
  locale,
}: {
  copy: HousingCopy;
  locale: Locale;
}) {
  const { pct, whole } = formats(locale);
  const { census, tenure, income, rent, tourist, places } = copy.sources;
  return (
    <StoryEngine locale={locale} story={STORY}>
      <div className="flex flex-col gap-20">
        <StoryStep>
          <section className="flex flex-col gap-6">
            <h2 className="font-display text-5xl leading-none tracking-tight text-balance md:text-7xl">
              {copy.hero.headline}
            </h2>
            <Lead>{copy.hero.body}</Lead>
            <div className="grid gap-4 sm:grid-cols-2">
              <Figure label={copy.hero.figures.share}>
                <ChartStat
                  format={pct}
                  relation={PROVINCES}
                  value={share("province")}
                />
              </Figure>
              <Figure label={copy.hero.figures.occasional}>
                <ChartStat
                  format={whole}
                  relation={PROVINCES}
                  value={sum("province.occasional")}
                />
              </Figure>
            </div>
            <SourceNote
              ask={ASKS.stock}
              note={copy.hero.note}
              sources={[census]}
              story={STORY}
            />
          </section>
        </StoryStep>

        <Step
          kicker={copy.myth.kicker}
          n={1}
          quote={copy.myth.quote}
          title={copy.myth.title}
        >
          <Lead>{copy.myth.body}</Lead>
          <div className="grid gap-4 sm:grid-cols-3">
            <Figure label={copy.myth.figures.towns}>
              <ChartStat format={whole} relation={TOWNS} value={count()} />
            </Figure>
            <Figure label={copy.myth.figures.vacant}>
              <ChartStat
                format={whole}
                relation={TOWNS}
                value={sum("town.vacant")}
              />
            </Figure>
            <Figure label={copy.myth.figures.share}>
              <ChartStat format={pct} relation={TOWNS} value={share("town")} />
            </Figure>
          </div>
          <HousingGraph />
          <SourceNote
            ask={ASKS.graph}
            note={copy.myth.note}
            sources={[census, places]}
            story={STORY}
          />
        </Step>

        <Step kicker={copy.income.kicker} n={2} title={copy.income.title}>
          <Lead>{copy.income.body}</Lead>
          <div className="grid gap-4 sm:grid-cols-3">
            <Figure label={copy.income.figures.towns}>
              <ChartStat format={whole} relation={TOWNS} value={count()} />
            </Figure>
            <Figure label={copy.income.figures.vacant}>
              <ChartStat
                format={whole}
                relation={TOWNS}
                value={sum("town.vacant")}
              />
            </Figure>
            <Figure label={copy.income.figures.share}>
              <ChartStat format={pct} relation={TOWNS} value={share("town")} />
            </Figure>
          </div>
          <ChartRoot height={320} relation={TOWNS}>
            <ChartBarY
              fill="var(--muted-foreground)"
              filterBy={null}
              opacity={0.25}
              x={incomeBand}
              y={share("town")}
            />
            <ChartBarY fill="var(--primary)" x={incomeBand} y={share("town")} />
            <ChartToggleX />
            <ChartHighlight />
            <ChartAxisX label={copy.income.axis.x} tickFormat={band} />
            <ChartAxisY grid label={copy.income.axis.y} />
          </ChartRoot>
          <SourceNote
            ask={ASKS.income}
            note={copy.income.note}
            sources={[census, income]}
            story={STORY}
          />
        </Step>

        <Step kicker={copy.renting.kicker} n={3} title={copy.renting.title}>
          <Lead>{copy.renting.body}</Lead>
          <div className="grid gap-4 sm:grid-cols-3">
            <Figure label={copy.renting.figures.vacant}>
              <ChartStat
                format={whole}
                relation={TENURE_TOWNS}
                value={sum("town.vacant")}
              />
            </Figure>
            <Figure label={copy.renting.figures.renting}>
              <ChartStat
                format={whole}
                relation={TENURE_TOWNS}
                value={sum("town.rentedHouseholds")}
              />
            </Figure>
            <Figure label={copy.renting.figures.per100}>
              <ChartStat
                format={whole}
                relation={TENURE_TOWNS}
                value={perHundredRenting}
              />
            </Figure>
          </div>
          <ChartRoot
            height={420}
            margin={{ top: 4, right: 24, bottom: 32, left: 170 }}
            relation={BIG_CITIES}
          >
            <ChartBarX
              fill="var(--muted-foreground)"
              filterBy={null}
              opacity={0.25}
              sort={{ y: "-x" }}
              x={sql`100.0 * ${field("town", "vacant")} / ${field("town", "rentedHouseholds")}`}
              y="town.name"
            />
            <ChartBarX
              fill="var(--primary)"
              sort={{ y: "-x" }}
              x={sql`100.0 * ${field("town", "vacant")} / ${field("town", "rentedHouseholds")}`}
              y="town.name"
            />
            <ChartToggleY />
            <ChartHighlight />
            <ChartAxisX grid label={copy.renting.axis} />
            <ChartAxisY label={null} />
          </ChartRoot>
          <SourceNote
            ask={ASKS.renting}
            note={copy.renting.note}
            sources={[census, tenure]}
            story={STORY}
          />
        </Step>

        <Step kicker={copy.rent.kicker} n={4} title={copy.rent.title}>
          <Lead>{copy.rent.body}</Lead>
          <div className="grid grid-cols-2 gap-4">
            <Figure label={copy.rent.figures.towns}>
              <ChartStat format={whole} relation={RENT_TOWNS} value={count()} />
            </Figure>
            <Figure label={copy.rent.figures.vacant}>
              <ChartStat
                format={whole}
                relation={RENT_TOWNS}
                value={sum("town.vacant")}
              />
            </Figure>
            <Figure label={copy.rent.figures.share}>
              <ChartStat
                format={pct}
                relation={RENT_TOWNS}
                value={share("town")}
              />
            </Figure>
            <Figure label={copy.rent.figures.occasional}>
              <ChartStat
                format={whole}
                relation={RENT_TOWNS}
                value={sum("town.occasional")}
              />
            </Figure>
          </div>
          <ChartRoot height={380} relation={RENT_TOWNS}>
            <ChartDot
              fill="var(--muted-foreground)"
              fillOpacity={0.2}
              filterBy={null}
              r={3}
              x="town.rentIndex"
              y={emptyPct("town")}
            />
            <ChartDot
              fill="var(--primary)"
              r={3}
              x="town.rentIndex"
              y={emptyPct("town")}
            />
            <ChartIntervalXY />
            <ChartHighlight />
            <ChartAxisX label={copy.rent.axis.x} />
            <ChartAxisY grid label={copy.rent.axis.y} />
          </ChartRoot>
          <SourceNote
            ask={ASKS.rentTowns}
            note={copy.rent.note}
            sources={[census, rent, tourist]}
            story={STORY}
          />
        </Step>

        <StoryStep>
          <aside className="bg-muted/50 flex flex-col gap-4 rounded-lg border p-6 md:p-8">
            <h2 className="font-display text-2xl tracking-tight">
              {copy.limits.title}
            </h2>
            <ul className="text-muted-foreground flex max-w-2xl list-disc flex-col gap-2 ps-5 leading-relaxed">
              {copy.limits.items.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </aside>
        </StoryStep>

        <Step kicker={copy.opinion.kicker} title={copy.opinion.title}>
          <div className="text-muted-foreground flex max-w-2xl flex-col gap-4 leading-relaxed">
            {copy.opinion.body}
          </div>
        </Step>

        <Step kicker={copy.how.kicker} title={copy.how.title}>
          <Lead>{copy.how.body}</Lead>
          <video
            className="w-full rounded-lg border"
            controls
            playsInline
            poster={asset("videos/housing-build/poster-light.webp")}
            preload="none"
            src={asset("videos/housing-build/light.mp4")}
          />
          <Program label={copy.how.mapping} source={MAPPING} />
          <Program label={copy.how.shapes} source={SHAPES} />
          <p className="text-muted-foreground text-xs">
            {copy.how.recorded}{" "}
            <a
              className="hover:text-foreground underline underline-offset-2"
              href="https://github.com/Kanzo-Tech/keasy/blob/main/e2e/demos/housing-build.demo.ts"
              rel="noreferrer"
              target="_blank"
            >
              housing-build.demo.ts
            </a>
            .
          </p>
          <h3 className="font-display mt-6 text-xl tracking-tight md:text-2xl">
            {copy.how.gave.title}
          </h3>
          <p className="text-muted-foreground max-w-2xl leading-relaxed">
            {copy.how.gave.lead}
          </p>
          <ul className="text-muted-foreground flex max-w-2xl list-disc flex-col gap-4 ps-5 leading-relaxed">
            {copy.how.gave.items.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </Step>
      </div>
    </StoryEngine>
  );
}
