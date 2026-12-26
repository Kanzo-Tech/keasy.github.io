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
  ChartRuleX,
  ChartRuleY,
  ChartStat,
  ChartText,
  ChartToggleY,
} from "@kanzo-tech/analytics";
import type { Pattern } from "@kanzo-tech/graphar";
import { column, isIn, literal, max, sql, sum } from "@kanzo-tech/mosaic";

import { SourceNote, type Source } from "./source-note";
import { StoryEngine, StoryStep } from "./story-engine";
import { Figure, Lead, Program, Step, formats } from "./story-parts";
import SHAPES from "../../../public/stories/affordability/graph/shapes.shex?raw";

import MAPPING from "@/content/stories/affordability/mapping.fossil?raw";
import type { Locale } from "@/i18n/ui";

// MAPPING is the program that wrote the graph, copied from keasy's
// infra/dev/examples/affordability/mapping.fossil; SHAPES is what it read, as the graph carries it.

// The affordability story: how many years of pay does a home cost? Six steps, each read from the
// graph written out of the MIVAU's, the INE's, the OECD's, the Banco de España's and the notaries'
// own tables (`infra/dev/examples/affordability` in keasy, written by data/stories/graph.mjs), then
// what the data do not say, what we think, and how we know.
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
/** The year of the first democratic elections: where Spain's years start, on the OECD's series. */
export const DEMOCRACY_YEAR = 1977;
/**
 * The first year of the Banco de España's indicators, and the year the OECD's prices become
 * Spain's: until 1986 they are the capital's area's (Banco Hipotecario), so step 1 marks it.
 */
export const BANK_YEAR = 1987;
/** The notaries' last full year: their annual series run 2007 to it. */
export const NOTARY_YEAR = 2025;
/** The top of the last bubble, by both measures of years of pay (checks.sql). */
export const PEAK_YEAR = 2007;
/**
 * The turns of the OECD's price over income that step 1 labels: the Transition's top and its
 * bottom, the first bubble's top, the second's, the crisis's bottom (checks.sql). Its bottom is 2015,
 * two years after the sales index's (2013), so the two are named apart.
 */
const TURNS = [1978, 1982, 1991, PEAK_YEAR, 2015];
const isTurn = isIn(
  column("year.year"),
  TURNS.map((year) => literal(year)),
);

// The patterns the steps read. Spain's years are one type; a region in a year is another, linked to
// its region (whose name the charts label by) and to Spain's year.
/** Every year of Spain's, from the Banco de España's first. */
export const YEARS: Pattern = [{ as: "year", type: "Year" }];
/** Spain's years with a wage cost: from 2000. */
export const PAID_YEARS: Pattern = [
  { as: "year", type: "Year", where: "salary IS NOT NULL" },
];
/** Spain's years with the notaries' counts: 2007 to their last full year. */
export const NOTARY_YEARS: Pattern = [
  { as: "year", type: "Year", where: "sales IS NOT NULL" },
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
/**
 * Every surveyed year of every region, with Spain's same year beside it: the lines of step 3. It
 * starts from the region, as the bars do, so a bar picked is a clause on the region and its whole
 * line answers. Spain's year comes through each region-year's own edge to it, so Spain's line is
 * read from the rows that draw the regions, with no second relation.
 */
export const REGION_YEARS: Pattern = [
  { as: "region", type: "Region" },
  { edge: "region", direction: "in" },
  { as: "ry", type: "RegionYear", where: "salary IS NOT NULL" },
  { edge: "inYear" },
  { as: "year", type: "Year" },
];
/**
 * The regions step 3 names in its title and its text, labelled at the end of their lines; the
 * other twelve sit too close to each other to label (Asturias and Galicia both at 5.8) and are
 * named on hover. By the INE's code: Balears, Madrid, Castilla-La Mancha, Extremadura.
 */
const NAMED_REGIONS = ["04", "13", "08", "11"];
/** Each region in the notaries' last full year: Ceuta and Melilla are not in their tables. */
export const REGIONS_NOTARY: Pattern = [
  { as: "region", type: "Region" },
  { edge: "region", direction: "in" },
  {
    as: "ry",
    type: "RegionYear",
    where: `year = ${NOTARY_YEAR} AND sales IS NOT NULL`,
  },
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

/**
 * The share of homes bought without a mortgage, %, over every row kept: the sales the notaries
 * counted less the loans they counted to buy one. Two counts of the same deeds, not one deed
 * matched to its loan, so it is a share of a year's market and not of anyone's purchase.
 */
export const cashShare = (as: string) =>
  sql`100.0 * (1 - ${sum(field(as, "mortgagedSales"))} / ${sum(field(as, "sales"))})`;
/** The same for one row. */
const cashShareRow = (as: string) =>
  sql`100.0 * (1 - ${field(as, "mortgagedSales")} / ${field(as, "sales")})`;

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
x = year.year, y = year.oecdPriceToIncome (the OECD's, 2015 = 100, from ${DEMOCRACY_YEAR})`,
  thermometers: `MATCH (year:Year WHERE salary IS NOT NULL)
x = year.year, y = 100 * year.salesIndex / salesIndex in ${BASE_YEAR} (and the same for appraisedPerM2 and salary)`,
  where: `MATCH (region:Region)<-[:region]-(ry:RegionYear WHERE year = ${LAST_YEAR})
x = ${HOME_M2} * ry.appraisedPerM2 / ry.salary, y = region.name
MATCH (region:Region)<-[:region]-(ry:RegionYear)-[:inYear]->(year:Year)
a line per region.name: x = ry.year, y = ry.yearsOfPay; Spain's: x = year.year, y = year.yearsOfPay`,
  rise: `MATCH (ry:RegionYear WHERE year IN (${BASE_YEAR}, ${SALES_YEAR}))-[:region]->(region:Region)
x = 100 * (salesIndex in ${SALES_YEAR} / salesIndex in ${BASE_YEAR} - 1), y = the same for salary, by region.name`,
  buyers: `MATCH (year:Year WHERE sales IS NOT NULL)
x = year.year, y = 100 * (1 - year.mortgagedSales / year.sales), beside year.companyBuyers
MATCH (region:Region)<-[:region]-(ry:RegionYear WHERE year = ${NOTARY_YEAR})
x = 100 * (1 - ry.mortgagedSales / ry.sales), y = region.name`,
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
  oecd: Source;
  notaries: Source;
  buyers: Source;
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
    /** What the rule at the year the OECD's prices become Spain's says. */
    switch: string;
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
    /** What the lines under the bars measure: their title. */
    lines: string;
    /** The lines' vertical axis. */
    linesAxis: string;
    /** Spain's line's label. */
    spain: string;
    note: string;
  };
  rise: {
    kicker: string;
    title: ReactNode;
    body: ReactNode;
    axis: { x: string; y: string };
    note: string;
  };
  buyers: Figures<"cash" | "companies"> & {
    kicker: string;
    title: ReactNode;
    body: ReactNode;
    series: { cash: string; companies: string };
    axis: string;
    regionsAxis: string;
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
  const {
    appraised,
    sales,
    salary,
    bank,
    wages,
    wagesByAge,
    mortgages,
    oecd,
    notaries,
    buyers,
  } = copy.sources;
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
          {/* One series, the OECD's, from the first democratic elections to the quarters published:
              no second line in other units beside it. The rule is where its prices stop being the
              capital's area's and become Spain's, so a reader does not take that jump for a market;
              the labelled dots are the turns the text names. Brushing picks years for the figure. */}
          <ChartRoot height={340} relation={YEARS}>
            <ChartRuleY at={100} stroke={QUIET} strokeOpacity={0.5} />
            <ChartRuleX at={BANK_YEAR} stroke={QUIET} strokeDasharray="2 3" />
            <ChartLineY
              stroke={SALES}
              strokeWidth={2.5}
              x="year.year"
              y="year.oecdPriceToIncome"
            />
            <ChartDot
              fill={SALES}
              filterBy={null}
              r={3.5}
              x="year.year"
              y={sql`CASE WHEN ${isTurn} THEN ${field("year", "oecdPriceToIncome")} END`}
            />
            <ChartText
              dy={-10}
              fill="var(--foreground)"
              filterBy={null}
              fontSize={11}
              text={sql`CASE WHEN ${isTurn} THEN CAST(${field("year", "year")} AS VARCHAR) END`}
              x="year.year"
              y="year.oecdPriceToIncome"
            />
            <ChartIntervalX />
            <ChartAxisX label={null} tickFormat={String} />
            <ChartAxisY grid label={copy.official.axis} />
          </ChartRoot>
          <p className="text-muted-foreground text-sm">
            {copy.official.switch}
          </p>
          <SourceNote
            ask={ASKS.official}
            note={copy.official.note}
            sources={[oecd, appraised, salary, bank]}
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
          {/* Every region's years of pay from 2000, one line each, with Spain over them: the
              fluctuation the bars, a single year, cannot show. Readable with nothing picked —
              the regions in one quiet ink, Spain in the foreground, the regions the text names
              labelled at their ends — and a bar picked keeps its region's line in that ink and
              leaves the rest grey, the crossfilter pair the bars above draw. ChartHighlight was
              tried first and dimmed nothing: a clause on the bars' relation did not reach it. The graph
              the page reads was drawn here as a canvas; it said less than this chart and is gone
              from the step until it can carry axes and a label per line. */}
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium">{copy.where.lines}</p>
            <ChartRoot
              height={420}
              margin={{ top: 12, right: 112, bottom: 32, left: 40 }}
              relation={REGION_YEARS}
            >
              <ChartLineY
                filterBy={null}
                stroke={QUIET}
                strokeOpacity={0.3}
                strokeWidth={1.25}
                x="ry.year"
                y="ry.yearsOfPay"
                z="region.name"
              />
              <ChartLineY
                stroke="var(--foreground)"
                strokeOpacity={0.6}
                strokeWidth={1.25}
                tip
                x="ry.year"
                y="ry.yearsOfPay"
                z="region.name"
              />
              <ChartLineY
                filterBy={null}
                stroke={SALES}
                strokeWidth={3}
                x="year.year"
                y="year.yearsOfPay"
              />
              <ChartText
                dx={6}
                fill="var(--foreground)"
                filterBy={null}
                fontSize={11}
                text={sql`CASE WHEN ${field("ry", "year")} = ${LAST_YEAR} AND ${isIn(
                  field("region", "code"),
                  NAMED_REGIONS.map((code) => literal(code)),
                )} THEN split_part(${field("region", "name")}, ',', 1) END`}
                textAnchor="start"
                x="ry.year"
                y="ry.yearsOfPay"
              />
              <ChartText
                dx={6}
                fill={SALES}
                filterBy={null}
                fontSize={12}
                fontWeight={600}
                text={sql`CASE WHEN ${field("year", "year")} = ${LAST_YEAR} THEN ${literal(copy.where.spain)} END`}
                textAnchor="start"
                x="year.year"
                y="year.yearsOfPay"
              />
              <ChartAxisX label={null} tickFormat={String} />
              <ChartAxisY grid label={copy.where.linesAxis} />
            </ChartRoot>
          </div>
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

        <Step kicker={copy.buyers.kicker} n={5} title={copy.buyers.title}>
          <Lead>{copy.buyers.body}</Lead>
          <div className="grid gap-4 sm:grid-cols-2">
            <Figure label={copy.buyers.figures.cash}>
              <ChartStat
                format={pct}
                relation={ONE_YEAR(NOTARY_YEAR)}
                value={cashShare("year")}
              />
            </Figure>
            <Figure label={copy.buyers.figures.companies}>
              <ChartStat
                format={pct}
                relation={ONE_YEAR(NOTARY_YEAR)}
                value={sum("year.companyBuyers")}
              />
            </Figure>
          </div>
          <Key
            items={[
              { label: copy.buyers.series.cash, color: SALES },
              { label: copy.buyers.series.companies, color: QUIET },
            ]}
          />
          <ChartRoot height={300} relation={NOTARY_YEARS}>
            <ChartLineY
              filterBy={null}
              stroke={QUIET}
              strokeDasharray="5 4"
              strokeWidth={2}
              x="year.year"
              y="year.companyBuyers"
            />
            <ChartLineY
              filterBy={null}
              stroke={SALES}
              strokeWidth={2.5}
              x="year.year"
              y={cashShareRow("year")}
            />
            <ChartAxisX label={null} tickFormat={String} />
            <ChartAxisY domain={[0, 100]} grid label={copy.buyers.axis} />
          </ChartRoot>
          {/* Where: each region's share in the notaries' last year, most bought without a loan at
              the top. It follows no simple line of price (the Balearic Islands, the dearest, sit in
              the middle), so the text names regions and claims no cause. Picking one narrows the
              graph in step 3 like the bars there. */}
          <ChartRoot
            height={440}
            margin={{ top: 4, right: 24, bottom: 32, left: 180 }}
            relation={REGIONS_NOTARY}
          >
            <ChartBarX
              fill={QUIET}
              filterBy={null}
              opacity={0.25}
              sort={{ y: "-x" }}
              x={cashShareRow("ry")}
              y="region.name"
            />
            <ChartBarX
              fill={SALES}
              sort={{ y: "-x" }}
              x={cashShareRow("ry")}
              y="region.name"
            />
            <ChartToggleY />
            <ChartHighlight />
            <ChartAxisX grid label={copy.buyers.regionsAxis} />
            <ChartAxisY label={null} />
          </ChartRoot>
          <SourceNote
            ask={ASKS.buyers}
            note={copy.buyers.note}
            sources={[notaries, buyers]}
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
