import type { ReactNode } from "react";

import {
  ChartAxisX,
  ChartAxisY,
  ChartBarX,
  ChartDot,
  ChartHighlight,
  ChartIntervalXY,
  ChartRoot,
  ChartStat,
  ChartToggleY,
} from "@kanzo-tech/analytics";
import { count, sql, sum } from "@kanzo-tech/mosaic";
import { StatLabel, StatRoot } from "@kanzo-tech/ui";

import { SourceNote, type Source } from "./source-note";
import { StoryEngine, StoryStep, type StoryTable } from "./story-engine";

// The housing story: four steps from Spain to one city, each a chart over the INE's own tables.
// The prose carries no figure of its own; every number is a `ChartStat` or a mark, so it is the
// query's and moves with the reader's filter. The figures the storyboard expects, and the checks
// the tables pass before they are published, are in `data/stories/housing/checks.sql`.

const STORY = "housing";

const CENSUS: Source = {
  label: "INE, Census 2021, table 59531",
  href: "https://www.ine.es/jaxiT3/Tabla.htm?t=59531",
  reference: "1 January 2021",
  retrieved: "21 Dec 2026",
};
const RENT: Source = {
  label: "INE, Rental Housing Price Index, table 59060",
  href: "https://www.ine.es/jaxiT3/Tabla.htm?t=59060",
  reference: "2024, 2015 = 100",
  retrieved: "21 Dec 2026",
};
const TOURIST: Source = {
  label: "INE, Tourist dwellings in Spain (experimental), table 5",
  href: "https://www.ine.es/experimental/viv_turistica/exp_viv_turistica_tablas.htm",
  reference: "May 2026",
  retrieved: "21 Dec 2026",
};

const TABLES: StoryTable[] = [
  { name: "spain", file: "stories/housing/spain.parquet" },
  { name: "provinces", file: "stories/housing/provinces.parquet" },
  { name: "municipalities", file: "stories/housing/municipalities.parquet" },
];

const VIEWS = {
  stock: `CREATE OR REPLACE VIEW stock AS
SELECT 'Empty' AS use, vacant AS homes FROM spain
UNION ALL SELECT 'Used now and then', occasional FROM spain
UNION ALL SELECT 'Lived in', dwellings - vacant - occasional FROM spain`,
  byProvince: `CREATE OR REPLACE VIEW by_province AS
SELECT province, vacant, dwellings, 100.0 * vacant / dwellings AS empty_pct
FROM provinces`,
  rentCities: `CREATE OR REPLACE VIEW rent_cities AS
SELECT municipality, vacant, dwellings, rent_index_2024,
       100.0 * vacant / dwellings AS empty_pct
FROM municipalities
WHERE rent_index_2024 IS NOT NULL`,
  bigCities: `CREATE OR REPLACE VIEW big_cities AS
SELECT municipality, vacant, tourist_dwellings_2026, dwellings
FROM municipalities
WHERE dwellings >= 150000`,
};

const pct = (n: number) => `${n.toLocaleString("en-GB", { maximumFractionDigits: 1 })}%`;
const whole = (n: number) => Math.round(n).toLocaleString("en-GB");

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 border-t pt-10" data-step={n}>
      <p className="text-muted-foreground text-sm">Step {n}</p>
      <h2 className="font-display text-2xl tracking-tight md:text-3xl">{title}</h2>
      <StoryStep>{children}</StoryStep>
    </section>
  );
}

function Figure({ label, children }: { label: string; children: ReactNode }) {
  return (
    <StatRoot className="bg-card rounded-box border p-4">
      <StatLabel>{label}</StatLabel>
      {children}
    </StatRoot>
  );
}

export function HousingStory() {
  return (
    <StoryEngine tables={TABLES} statements={Object.values(VIEWS)}>
      <div className="flex flex-col gap-16">
        <Step n={1} title="Spain counts millions of empty homes">
          <p className="text-muted-foreground max-w-2xl leading-relaxed">
            The 2021 census does not ask whether a home is empty: it reads the electricity meter. A home
            with no contract, or one that used less in a year than an average home of its town would in
            fifteen days, counts as empty.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Figure label="Empty homes in Spain">
              <ChartStat relation="spain" value={sum("vacant")} format={whole} />
            </Figure>
            <Figure label="Share of all homes">
              <ChartStat relation="spain" value={sql`100.0 * sum(vacant) / sum(dwellings)`} format={pct} />
            </Figure>
          </div>
          <ChartRoot height={150} margin={{ top: 4, right: 24, bottom: 32, left: 130 }} relation="stock">
            <ChartBarX fill="var(--primary)" sort={{ y: "-x" }} x="homes" y="use" />
            <ChartAxisX grid label="homes" />
            <ChartAxisY label={null} />
          </ChartRoot>
          <SourceNote story={STORY} sources={[CENSUS]} query={VIEWS.stock} />
        </Step>

        <Step n={2} title="Most of them are where nobody is looking for a flat">
          <p className="text-muted-foreground max-w-2xl leading-relaxed">
            The share of empty homes by province. Inland Spain and Galicia lead; the provinces of the
            big cities are at the bottom. Pick a province to see its figures.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Figure label="Empty homes in the provinces picked">
              <ChartStat relation="by_province" value={sum("vacant")} format={whole} />
            </Figure>
            <Figure label="Share of their homes">
              <ChartStat relation="by_province" value={sql`100.0 * sum(vacant) / sum(dwellings)`} format={pct} />
            </Figure>
          </div>
          <ChartRoot height={900} margin={{ top: 4, right: 24, bottom: 32, left: 150 }} relation="by_province">
            <ChartBarX fill="var(--muted-foreground)" filterBy={null} opacity={0.25} sort={{ y: "-x" }} x="empty_pct" y="province" />
            <ChartBarX fill="var(--primary)" sort={{ y: "-x" }} x="empty_pct" y="province" />
            <ChartToggleY />
            <ChartHighlight />
            <ChartAxisX grid label="% of homes empty" />
            <ChartAxisY label={null} />
          </ChartRoot>
          <SourceNote
            story={STORY}
            sources={[CENSUS]}
            query={VIEWS.byProvince}
            note="Provinces, not towns: the INE publishes towns of 375 homes or more only, and the towns it leaves out are the emptiest. The 52 provinces add up to Spain's total exactly."
          />
        </Step>

        <Step n={3} title="Where rents rose most, fewer homes stand empty, but still many">
          <p className="text-muted-foreground max-w-2xl leading-relaxed">
            Every town of over 10,000 people: how much its rent has risen since 2015, against the share
            of its homes that stand empty. Drag over the chart to select towns; the figures follow.
          </p>
          <div className="grid gap-4 sm:grid-cols-3">
            <Figure label="Towns selected">
              <ChartStat relation="rent_cities" value={count()} format={whole} />
            </Figure>
            <Figure label="Empty homes in them">
              <ChartStat relation="rent_cities" value={sum("vacant")} format={whole} />
            </Figure>
            <Figure label="Share of their homes">
              <ChartStat relation="rent_cities" value={sql`100.0 * sum(vacant) / sum(dwellings)`} format={pct} />
            </Figure>
          </div>
          <ChartRoot height={380} relation="rent_cities">
            <ChartDot fill="var(--muted-foreground)" fillOpacity={0.2} filterBy={null} r={3} x="rent_index_2024" y="empty_pct" />
            <ChartDot fill="var(--primary)" r={3} x="rent_index_2024" y="empty_pct" />
            <ChartIntervalXY />
            <ChartHighlight />
            <ChartAxisX label="rent in 2024 (2015 = 100)" />
            <ChartAxisY grid label="% of homes empty" />
          </ChartRoot>
          <SourceNote
            story={STORY}
            sources={[CENSUS, RENT]}
            query={VIEWS.rentCities}
            note="The Basque Country and Navarre have no rent index: the INE builds it from the state income tax, which they do not collect."
          />
        </Step>

        <Step n={4} title="In the big cities, empty homes outnumber tourist flats">
          <p className="text-muted-foreground max-w-2xl leading-relaxed">
            Cities of over 150,000 homes: the homes the census found empty, against the tourist flats
            the INE counted on the platforms. Pick a city.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Figure label="Empty homes per tourist flat">
              <ChartStat relation="big_cities" value={sql`sum(vacant) / sum(tourist_dwellings_2026)`} format={(n) => n.toFixed(1)} />
            </Figure>
            <Figure label="Tourist flats">
              <ChartStat relation="big_cities" value={sum("tourist_dwellings_2026")} format={whole} />
            </Figure>
          </div>
          <ChartRoot height={420} margin={{ top: 4, right: 24, bottom: 32, left: 160 }} relation="big_cities">
            <ChartBarX fill="var(--muted-foreground)" filterBy={null} opacity={0.25} sort={{ y: "-x" }} x="vacant" y="municipality" />
            <ChartBarX fill="var(--primary)" sort={{ y: "-x" }} x="vacant" y="municipality" />
            <ChartDot fill="var(--destructive)" r={4} x="tourist_dwellings_2026" y="municipality" />
            <ChartToggleY />
            <ChartHighlight />
            <ChartAxisX grid label="empty homes (bars) · tourist flats (dots)" />
            <ChartAxisY label={null} />
          </ChartRoot>
          <SourceNote
            story={STORY}
            sources={[CENSUS, TOURIST]}
            query={VIEWS.bigCities}
            note="The two counts are five years apart: empty homes on 1 January 2021, tourist flats in May 2026."
          />
        </Step>
      </div>
    </StoryEngine>
  );
}
