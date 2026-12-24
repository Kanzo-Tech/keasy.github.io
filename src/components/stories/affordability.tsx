import type { ReactNode } from "react";

import {
  ChartAxisX,
  ChartAxisY,
  ChartBarX,
  ChartDot,
  ChartHighlight,
  ChartIntervalX,
  ChartLineY,
  ChartLink,
  ChartRoot,
  ChartRuleY,
  ChartStat,
  ChartText,
  ChartToggleY,
} from "@kanzo-tech/analytics";
import type { Pattern } from "@kanzo-tech/graphar";
import { column, max, sql, sum } from "@kanzo-tech/mosaic";

import { SourceNote, type Source } from "./source-note";
import { StoryEngine, StoryStep } from "./story-engine";
import { StoryGraph } from "./story-graph";
import { Figure, Lead, Program, Step, formats } from "./story-parts";
import SHAPES from "../../../public/stories/affordability/graph/shapes.shex?raw";

import MAPPING from "@/content/stories/affordability/mapping.fossil?raw";
import type { Locale } from "@/i18n/ui";

// MAPPING is the program that wrote the graph, copied from keasy's
// infra/dev/examples/affordability/mapping.fossil; SHAPES is what it read, as the graph carries it.

// The affordability story: how many years of pay does a home cost? Six steps, each read from the
// graph written out of the MIVAU's and the INE's own tables (`infra/dev/examples/affordability` in
// keasy, written by data/stories/graph.mjs), then what the data do not say, what we think, and how
// we know.
//
// As in the housing story, this file is the story's shape and its words are one file per language,
// `affordability.en.tsx` and `affordability.es.tsx`. Every number is a `Read`, a `ChartStat` or a
// mark; what a sentence says in words is checked in data/stories/affordability/checks.sql.

export const STORY = "affordability";

/**
 * The home every figure prices: 90 m², a common size for a family flat and the one Spain's housing
 * statistics are usually read at. A convention, said on the page; the page never hides it in a number.
 */
const HOME_M2 = 90;
/**
 * The year two series meet at 100 in step 2: the year the sales index bottomed out (checks.sql). An
 * index has no level of its own, so two indices are compared from a common year; the trough is the
 * year that asks "since prices last fell, what rose faster?".
 */
export const BASE_YEAR = 2013;
/**
 * The current year, as far as it is published: its `quarters` are those both the appraised value
 * and the wage cost have reached (2026: January to June). checks.sql fails when a quarter arrives.
 */
export const LAST_YEAR = 2026;
/** The last full year of the INE's sales index: it has published no quarter of the current one. */
export const SALES_YEAR = 2025;
/** The last year of the wage structure survey, the only source of the median and of pay by age. */
export const SURVEY_YEAR = 2024;
/** The first year of the wage cost survey: where years of pay, and every region, start. */
export const FIRST_YEAR = 2000;
/** The first year of the Banco de España's indicators: where Spain's years start. */
export const BANK_YEAR = 1987;
/** The top of the last bubble, by both measures of years of pay (checks.sql). */
export const PEAK_YEAR = 2007;

// The patterns the steps read. Spain's years are one type; a region in a year is another, linked to
// its region (whose name the charts label by) and to Spain's year.
/** Every year of Spain's, from the Banco de España's first. */
export const YEARS: Pattern = [{ as: "year", type: "Year" }];
/** Spain's years with a wage cost: from 2000. */
export const PAID_YEARS: Pattern = [
  { as: "year", type: "Year", where: "salary IS NOT NULL" },
];
/** Spain's years with a wage cost and a mortgage rate: the INE's mortgage series starts in 2009. */
export const MORTGAGE_YEARS: Pattern = [
  {
    as: "year",
    type: "Year",
    where: "salary IS NOT NULL AND mortgageRate IS NOT NULL",
  },
];
/** Spain's years with pay by age and a mortgage rate: 2009 to the wage survey's last. */
export const YOUNG_YEARS: Pattern = [
  {
    as: "year",
    type: "Year",
    where: "wage25to29 IS NOT NULL AND mortgageRate IS NOT NULL",
  },
];
export const ONE_YEAR = (year: number): Pattern => [
  { as: "year", type: "Year", where: `year = ${year}` },
];
/**
 * Each region in the current year, with its name: Ceuta and Melilla are not surveyed. It starts
 * from the region, so a bar picked is a clause on the region and not on its year: the line under
 * the map then draws every year of it, where a clause on the region-year kept that year alone.
 */
export const REGIONS_LAST: Pattern = [
  { as: "region", type: "Region" },
  { edge: "region", direction: "in" },
  {
    as: "ry",
    type: "RegionYear",
    where: `year = ${LAST_YEAR} AND salary IS NOT NULL`,
  },
];
/** Each surveyed region in every year it is surveyed: 2000 on. */
export const REGIONS_PAID: Pattern = [
  { as: "ry", type: "RegionYear", where: "salary IS NOT NULL" },
  { edge: "region" },
  { as: "region", type: "Region" },
];
/** Each surveyed region in the two years step 4 compares. */
export const REGIONS_THEN_NOW: Pattern = [
  {
    as: "ry",
    type: "RegionYear",
    where: `year IN (${BASE_YEAR}, ${SALES_YEAR}) AND salary IS NOT NULL`,
  },
  { edge: "region" },
  { as: "region", type: "Region" },
];
/** One region in `years`, by the INE's code. */
export const ONE_REGION = (code: string, years: number[]): Pattern => [
  { as: "ry", type: "RegionYear", where: `year IN (${years.join(", ")})` },
  { edge: "region" },
  { as: "region", type: "Region", where: `code = '${code}'` },
];
const field = (as: string, property: string) => column(`${as}.${property}`);

/**
 * Years of pay the home costs, over every row kept: its price over the year's wage cost per worker
 * (`salary`, the mean). Of `wage` instead, for the survey's median.
 */
export const yearsOfPay = (as: string, wage = "salary") =>
  sql`${HOME_M2} * ${sum(field(as, "appraisedPerM2"))} / ${sum(field(as, wage))}`;
/** The same for one row, for a line or a bar that draws each row. */
const yearsOfPayRow = (as: string) =>
  sql`${HOME_M2} * ${field(as, "appraisedPerM2")} / ${field(as, "salary")}`;
/** The home's appraised price, €. */
export const price = (as: string) =>
  sql`${HOME_M2} * ${sum(field(as, "appraisedPerM2"))}`;

/**
 * A year's mortgage payments on the home, €: 80 % of its price (what a bank lends on a first home)
 * over the year's mean term at its mean rate, repaid in equal monthly instalments (the French
 * method Spanish mortgages use). The page shows this formula; it is a convention, not a survey.
 */
const payments = (as: string) => {
  const rate = sql`${field(as, "mortgageRate")} / 1200`;
  return sql`0.8 * ${HOME_M2} * ${field(as, "appraisedPerM2")} * ${rate} / (1 - pow(1 + ${rate}, -12 * ${field(as, "mortgageTerm")})) * 12`;
};
/** The share of a wage the year's payments take, % — of the wage cost, or of `wage`. */
const effortRow = (as: string, wage = "salary") =>
  sql`100.0 * ${payments(as)} / ${field(as, wage)}`;
/** The same over every row kept: one year, in a figure. */
export const effort = (as: string, wage = "salary") =>
  sql`100.0 * ${sum(payments(as))} / ${sum(field(as, wage))}`;
/**
 * What must be saved before a bank lends: the 20 % it does not, and about 10 % in taxes and fees
 * (the transfer tax alone is 6 % to 11 % by region), in years of `wage`.
 */
export const entry = (as: string, wage = "salary") =>
  sql`0.3 * ${price(as)} / ${sum(field(as, wage))}`;

/** How much a measure rose from `from` to `to`, %, over the rows of a region or of Spain. */
export const rise = (
  as: string,
  property: string,
  from: number,
  to: number,
) => {
  const at = (year: number) =>
    max(field(as, property)).where(sql`${field(as, "year")} = ${year}`);
  return sql`100.0 * (${at(to)} / ${at(from)} - 1)`;
};
/** A measure on one row as an index, the base year = 100: a window over the whole series. */
const indexRow = (as: string, property: string) =>
  sql`100.0 * ${field(as, property)} / max(CASE WHEN ${field(as, "year")} = ${BASE_YEAR} THEN ${field(as, property)} END) OVER ()`;

const ASKS = {
  hero: `MATCH (year:Year WHERE year = ${LAST_YEAR})
${HOME_M2} * year.appraisedPerM2 / year.salary`,
  official: `MATCH (year:Year)
x = year.year, y = ${HOME_M2} * year.appraisedPerM2 / year.salary (from ${FIRST_YEAR}) and year.priceToIncome (the Banco de España's, from ${BANK_YEAR})`,
  thermometers: `MATCH (year:Year WHERE salary IS NOT NULL)
x = year.year, y = 100 * year.salesIndex / salesIndex in ${BASE_YEAR} (and the same for appraisedPerM2 and salary)`,
  where: `MATCH (ry:RegionYear WHERE year = ${LAST_YEAR})-[:region]->(region:Region)
x = ${HOME_M2} * ry.appraisedPerM2 / ry.salary, y = region.name`,
  rise: `MATCH (ry:RegionYear WHERE year IN (${BASE_YEAR}, ${SALES_YEAR}))-[:region]->(region:Region)
x = 100 * (salesIndex in ${SALES_YEAR} / salesIndex in ${BASE_YEAR} - 1), y = the same for salary, by region.name`,
  payment: `MATCH (year:Year)
loan = 0.8 * ${HOME_M2} * year.appraisedPerM2, i = year.mortgageRate / 1200, n = 12 * year.mortgageTerm
y = 100 * 12 * loan * i / (1 - (1 + i)^-n) / year.salary, beside year.householdEffort (the Banco de España's)`,
  young: `MATCH (year:Year WHERE wage25to29 IS NOT NULL AND mortgageRate IS NOT NULL)
the payment above over year.wage25to29 and over year.wageMedian; entry = 0.3 * ${HOME_M2} * year.appraisedPerM2 / year.wage25to29`,
};

export interface AffordabilitySources {
  appraised: Source;
  sales: Source;
  salary: Source;
  bank: Source;
  wages: Source;
  wagesByAge: Source;
  mortgages: Source;
}

interface Figures<K extends string> {
  figures: Record<K, string>;
}

/** Everything the story says, in one language. A sentence that quotes a figure holds a `Read`. */
export interface AffordabilityCopy {
  sources: AffordabilitySources;
  hero: Figures<"price" | "wage"> & {
    headline: ReactNode;
    body: ReactNode;
    note: string;
  };
  official: Figures<"years"> & {
    kicker: string;
    title: ReactNode;
    body: ReactNode;
    series: { ours: string; bank: string };
    axis: string;
    note: string;
  };
  thermometers: {
    kicker: string;
    title: ReactNode;
    body: ReactNode;
    why: { title: string; items: ReactNode[] };
    series: { sales: string; appraised: string; wage: string };
    axis: string;
    note: string;
  };
  where: Figures<"years" | "price"> & {
    kicker: string;
    title: ReactNode;
    body: ReactNode;
    axis: string;
    /** The line under the map: its axis, and its two series' keys. */
    trend: { axis: string; chosen: string; all: string };
    note: string;
  };
  rise: {
    kicker: string;
    title: ReactNode;
    body: ReactNode;
    axis: { x: string; y: string };
    note: string;
  };
  payment: Figures<"effort"> & {
    kicker: string;
    title: ReactNode;
    body: ReactNode;
    series: { ours: string; bank: string };
    axis: string;
    note: string;
  };
  young: Figures<"effort" | "entry"> & {
    kicker: string;
    title: ReactNode;
    body: ReactNode;
    series: { median: string; young: string };
    axis: string;
    note: string;
  };
  limits: { title: string; items: ReactNode[] };
  opinion: { kicker: string; title: string; body: ReactNode };
  how: {
    kicker: string;
    title: string;
    body: ReactNode;
    mapping: string;
    shapes: string;
  };
}

/** A line's name, written beside the chart in its colour: the legend for a chart of two or three lines. */
function Key({ items }: { items: { label: string; color: string }[] }) {
  return (
    <ul className="text-muted-foreground flex flex-wrap gap-x-6 gap-y-1 text-sm">
      {items.map((item) => (
        <li className="flex items-center gap-2" key={item.label}>
          <span
            aria-hidden="true"
            className="inline-block h-0.5 w-5"
            style={{ background: item.color }}
          />
          {item.label}
        </li>
      ))}
    </ul>
  );
}

const SALES = "var(--primary)";
const QUIET = "var(--muted-foreground)";

export function AffordabilityStory({
  copy,
  locale,
}: {
  copy: AffordabilityCopy;
  locale: Locale;
}) {
  const { pct, whole, one } = formats(locale);
  const { appraised, sales, salary, bank, wages, wagesByAge, mortgages } =
    copy.sources;
  const euro = (n: number) => `${whole(n)} €`;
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
              <Figure label={copy.hero.figures.price}>
                <ChartStat
                  format={euro}
                  relation={ONE_YEAR(LAST_YEAR)}
                  value={price("year")}
                />
              </Figure>
              <Figure label={copy.hero.figures.wage}>
                <ChartStat
                  format={euro}
                  relation={ONE_YEAR(LAST_YEAR)}
                  value={sum("year.salary")}
                />
              </Figure>
            </div>
            <SourceNote
              ask={ASKS.hero}
              note={copy.hero.note}
              sources={[appraised, salary]}
              story={STORY}
            />
          </section>
        </StoryStep>

        <Step kicker={copy.official.kicker} n={1} title={copy.official.title}>
          <Lead>{copy.official.body}</Lead>
          <div className="grid gap-4 sm:grid-cols-2">
            <Figure label={copy.official.figures.years}>
              <ChartStat
                format={one}
                relation={PAID_YEARS}
                value={yearsOfPay("year")}
              />
            </Figure>
          </div>
          <Key
            items={[
              { label: copy.official.series.ours, color: SALES },
              { label: copy.official.series.bank, color: QUIET },
            ]}
          />
          <ChartRoot height={320} relation={YEARS}>
            <ChartLineY
              filterBy={null}
              stroke={QUIET}
              strokeDasharray="5 4"
              strokeWidth={2}
              x="year.year"
              y="year.priceToIncome"
            />
            <ChartLineY
              stroke={SALES}
              strokeWidth={2.5}
              x="year.year"
              y={yearsOfPayRow("year")}
            />
            <ChartIntervalX />
            <ChartAxisX label={null} tickFormat={String} />
            <ChartAxisY grid label={copy.official.axis} />
          </ChartRoot>
          <SourceNote
            ask={ASKS.official}
            note={copy.official.note}
            sources={[appraised, salary, bank]}
            story={STORY}
          />
        </Step>

        <Step
          kicker={copy.thermometers.kicker}
          n={2}
          title={copy.thermometers.title}
        >
          <Lead>{copy.thermometers.body}</Lead>
          <Key
            items={[
              { label: copy.thermometers.series.sales, color: SALES },
              { label: copy.thermometers.series.appraised, color: QUIET },
              {
                label: copy.thermometers.series.wage,
                color: "var(--chart-4)",
              },
            ]}
          />
          <ChartRoot height={340} relation={PAID_YEARS}>
            <ChartRuleY at={100} stroke={QUIET} strokeOpacity={0.5} />
            <ChartLineY
              filterBy={null}
              stroke={QUIET}
              strokeDasharray="5 4"
              strokeWidth={2}
              x="year.year"
              y={indexRow("year", "appraisedPerM2")}
            />
            <ChartLineY
              filterBy={null}
              stroke="var(--chart-4)"
              strokeWidth={2}
              x="year.year"
              y={indexRow("year", "salary")}
            />
            <ChartLineY
              filterBy={null}
              stroke={SALES}
              strokeWidth={3}
              x="year.year"
              y={indexRow("year", "salesIndex")}
            />
            <ChartAxisX label={null} tickFormat={String} />
            <ChartAxisY grid label={copy.thermometers.axis} />
          </ChartRoot>
          <div className="bg-muted/50 flex flex-col gap-3 rounded-lg border p-6">
            <h3 className="font-display text-xl tracking-tight">
              {copy.thermometers.why.title}
            </h3>
            <ul className="text-muted-foreground flex max-w-2xl list-disc flex-col gap-2 ps-5 leading-relaxed">
              {copy.thermometers.why.items.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
          <SourceNote
            ask={ASKS.thermometers}
            note={copy.thermometers.note}
            sources={[sales, appraised, salary]}
            story={STORY}
          />
        </Step>

        <Step kicker={copy.where.kicker} n={3} title={copy.where.title}>
          <Lead>{copy.where.body}</Lead>
          <div className="grid gap-4 sm:grid-cols-2">
            <Figure label={copy.where.figures.years}>
              <ChartStat
                format={one}
                relation={REGIONS_LAST}
                value={yearsOfPay("ry")}
              />
            </Figure>
            <Figure label={copy.where.figures.price}>
              <ChartStat
                format={euro}
                relation={REGIONS_LAST}
                value={sql`${price("ry")} / count(*)`}
              />
            </Figure>
          </div>
          <ChartRoot
            height={440}
            margin={{ top: 4, right: 24, bottom: 32, left: 180 }}
            relation={REGIONS_LAST}
          >
            <ChartBarX
              fill={QUIET}
              filterBy={null}
              opacity={0.25}
              sort={{ y: "-x" }}
              x={yearsOfPayRow("ry")}
              y="region.name"
            />
            <ChartBarX
              fill={SALES}
              sort={{ y: "-x" }}
              x={yearsOfPayRow("ry")}
              y="region.name"
            />
            <ChartToggleY />
            <ChartHighlight />
            <ChartAxisX grid label={copy.where.axis} />
            <ChartAxisY label={null} />
          </ChartRoot>
          {/* The graph the page reads, on a map: every vertex at its capital's point (the IGN's),
              so a region's years sit on it and Spain's on Madrid. Time is the timeline under it,
              by `year`: a window brushed or played keeps those years' vertices, and a lasso around
              a region narrows the bars and the figures above. */}
          <StoryGraph time="year" title="name" x="longitude" y="latitude" />
          {/* How it moved, crossfiltered: the 17 surveyed regions taken together, faint and
              unfiltered, and in front the same over what the bars, the map or the timeline keep.
              Each year's point is the kept regions' prices over their wages, summed, so two regions
              read as one place rather than as a mean of two ratios. */}
          <Key
            items={[
              { label: copy.where.trend.chosen, color: SALES },
              { label: copy.where.trend.all, color: QUIET },
            ]}
          />
          <ChartRoot height={280} relation={REGIONS_PAID}>
            <ChartLineY
              filterBy={null}
              stroke={QUIET}
              strokeDasharray="5 4"
              strokeWidth={2}
              x="ry.year"
              y={yearsOfPay("ry")}
            />
            <ChartLineY
              stroke={SALES}
              strokeWidth={2.5}
              x="ry.year"
              y={yearsOfPay("ry")}
            />
            <ChartAxisX label={null} tickFormat={String} />
            <ChartAxisY grid label={copy.where.trend.axis} />
          </ChartRoot>
          <SourceNote
            ask={ASKS.where}
            note={copy.where.note}
            sources={[appraised, salary]}
            story={STORY}
          />
        </Step>

        <Step kicker={copy.rise.kicker} n={4} title={copy.rise.title}>
          <Lead>{copy.rise.body}</Lead>
          <ChartRoot
            height={420}
            margin={{ top: 16, right: 150, bottom: 40, left: 48 }}
            relation={REGIONS_THEN_NOW}
          >
            {/* Where price and wage rose alike. A link, not a line: a line on `data` has no table
                for Mosaic to order, and its query throws. */}
            <ChartLink
              data={[{ x1: 15, y1: 15, x2: 45, y2: 45 }]}
              stroke={QUIET}
              strokeDasharray="4 4"
              x1="x1"
              x2="x2"
              y1="y1"
              y2="y2"
            />
            <ChartDot
              fill={SALES}
              r={5}
              x={rise("ry", "salesIndex", BASE_YEAR, SALES_YEAR)}
              y={rise("ry", "salary", BASE_YEAR, SALES_YEAR)}
              z="region.name"
            />
            <ChartText
              dx={8}
              fill="var(--foreground)"
              fontSize={11}
              text="region.name"
              textAnchor="start"
              x={rise("ry", "salesIndex", BASE_YEAR, SALES_YEAR)}
              y={rise("ry", "salary", BASE_YEAR, SALES_YEAR)}
            />
            <ChartAxisX grid label={copy.rise.axis.x} />
            <ChartAxisY grid label={copy.rise.axis.y} />
          </ChartRoot>
          <SourceNote
            ask={ASKS.rise}
            note={copy.rise.note}
            sources={[sales, salary]}
            story={STORY}
          />
        </Step>

        <Step kicker={copy.payment.kicker} n={5} title={copy.payment.title}>
          <Lead>{copy.payment.body}</Lead>
          <div className="grid gap-4 sm:grid-cols-2">
            <Figure label={copy.payment.figures.effort}>
              <ChartStat
                format={pct}
                relation={MORTGAGE_YEARS}
                value={effort("year")}
              />
            </Figure>
          </div>
          <Key
            items={[
              { label: copy.payment.series.ours, color: SALES },
              { label: copy.payment.series.bank, color: QUIET },
            ]}
          />
          <ChartRoot height={300} relation={YEARS}>
            <ChartLineY
              filterBy={null}
              stroke={QUIET}
              strokeDasharray="5 4"
              strokeWidth={2}
              x="year.year"
              y="year.householdEffort"
            />
            <ChartLineY
              stroke={SALES}
              strokeWidth={2.5}
              x="year.year"
              y={effortRow("year")}
            />
            <ChartIntervalX />
            <ChartAxisX label={null} tickFormat={String} />
            <ChartAxisY grid label={copy.payment.axis} />
          </ChartRoot>
          <SourceNote
            ask={ASKS.payment}
            note={copy.payment.note}
            sources={[appraised, salary, mortgages, bank]}
            story={STORY}
          />
        </Step>

        <Step kicker={copy.young.kicker} n={6} title={copy.young.title}>
          <Lead>{copy.young.body}</Lead>
          <div className="grid gap-4 sm:grid-cols-2">
            <Figure label={copy.young.figures.effort}>
              <ChartStat
                format={pct}
                relation={ONE_YEAR(SURVEY_YEAR)}
                value={effort("year", "wage25to29")}
              />
            </Figure>
            <Figure label={copy.young.figures.entry}>
              <ChartStat
                format={one}
                relation={ONE_YEAR(SURVEY_YEAR)}
                value={entry("year", "wage25to29")}
              />
            </Figure>
          </div>
          <Key
            items={[
              { label: copy.young.series.young, color: SALES },
              { label: copy.young.series.median, color: QUIET },
            ]}
          />
          <ChartRoot height={300} relation={YOUNG_YEARS}>
            <ChartLineY
              stroke={QUIET}
              strokeWidth={2}
              x="year.year"
              y={effortRow("year", "wageMedian")}
            />
            <ChartLineY
              stroke={SALES}
              strokeWidth={2.5}
              x="year.year"
              y={effortRow("year", "wage25to29")}
            />
            <ChartAxisX label={null} tickFormat={String} />
            <ChartAxisY grid label={copy.young.axis} />
          </ChartRoot>
          <SourceNote
            ask={ASKS.young}
            note={copy.young.note}
            sources={[appraised, wagesByAge, wages, mortgages]}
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
          <Program label={copy.how.mapping} source={MAPPING} />
          <Program label={copy.how.shapes} source={SHAPES} />
        </Step>
      </div>
    </StoryEngine>
  );
}
