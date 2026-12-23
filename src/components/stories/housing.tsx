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
import type { Pattern } from "@kanzo-tech/graphar";
import { column, count, sql, sum } from "@kanzo-tech/mosaic";
import { StatLabel, StatRoot } from "@kanzo-tech/ui";

import { SourceNote, type Source } from "./source-note";
import { StoryEngine, StoryStep } from "./story-engine";
import { HousingGraph } from "./story-graph";
import { Read } from "./story-read";
import SHAPES from "../../../public/stories/housing/graph/shapes.shex?raw";

import MAPPING from "@/content/stories/housing/mapping.fossil?raw";

// MAPPING is the program keasy ran, copied from keasy's infra/dev/examples/housing/mapping.fossil;
// SHAPES is what it read, as the graph itself carries it (graph.graph.yml's extra_info).

// The housing story: five steps from Spain to one city, each read from the graph keasy built out of
// the INE's own tables (`infra/dev/examples/housing` in keasy).
// The prose carries no figure of its own; every number is a `ChartStat` or a mark, so it is the
// query's and moves with the reader's filter. The checks the graph passes before it is published
// are in `data/stories/housing/checks.sql`.

const STORY = "housing";

const CENSUS: Source = {
  label: "INE, Census 2021, table 59531",
  href: "https://www.ine.es/jaxi/Tabla.htm?tpx=59531&L=0",
  reference: "1 January 2021",
  retrieved: "21 Dec 2026",
};
const RENT: Source = {
  label: "INE, Rental Housing Price Index, table 59060",
  href: "https://www.ine.es/jaxiT3/Tabla.htm?t=59060",
  reference: "2024, 2015 = 100",
  retrieved: "21 Dec 2026",
};
const PLACES: Source = {
  label: "IGN, Nomenclátor Geográfico de Municipios y Entidades de Población, population nuclei",
  href: "https://api-features.ign.es/collections/nuc",
  reference: "capitals of towns and provinces",
  retrieved: "23 Dec 2026",
};
const TOURIST: Source = {
  label: "INE, Tourist dwellings in Spain (experimental), table 39363",
  href: "https://www.ine.es/jaxiT3/Tabla.htm?t=39363",
  reference: "May 2026",
  retrieved: "21 Dec 2026",
};

// The patterns the steps read, keasy's way: a chart reads a type of the graph, and its fields are
// the pattern's variable and the type's property, `province.vacant`. A pattern's `where` is SQL
// over the type's own columns.
const PROVINCES: Pattern = [{ as: "province", type: "Province" }];
const TOWNS: Pattern = [{ as: "town", type: "Municipality" }];
const RENT_TOWNS: Pattern = [{ as: "town", type: "Municipality", where: "rentIndex IS NOT NULL" }];
const BIG_CITIES: Pattern = [{ as: "town", type: "Municipality", where: "dwellings >= 150000" }];

// What each step asks of the graph, shown under its chart. The pattern is what the chart reads;
// the SQL is what the figures compute over it.
const ASKS = {
  stock: `MATCH (province:Province)
SUM(province.vacant), 100 * SUM(province.vacant) / SUM(province.dwellings)`,
  byProvince: `MATCH (province:Province)
x = 100 * province.vacant / province.dwellings, y = province.name`,
  graph: `MATCH (town:Municipality)-[:containedInPlace]->(province:Province)
x = longitude, y = latitude; the figures sum town.vacant over what is selected`,
  rentTowns: `MATCH (town:Municipality WHERE rentIndex IS NOT NULL)
x = town.rentIndex, y = 100 * town.vacant / town.dwellings`,
  bigCities: `MATCH (town:Municipality WHERE dwellings >= 150000)
x = town.vacant (bars), town.touristDwellings (dots), y = town.name`,
};

const field = (as: string, property: string) => column(`${as}.${property}`);
/** The share of the homes empty, over every row the step keeps. */
const share = (as: string) => sql`100.0 * sum(${field(as, "vacant")}) / sum(${field(as, "dwellings")})`;
/** The share of one row's homes empty. */
const emptyPct = (as: string) => sql`100.0 * ${field(as, "vacant")} / ${field(as, "dwellings")}`;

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

const asset = (path: string) => `${import.meta.env.BASE_URL.replace(/\/?$/, "/")}${path}`;

/** A program the graph was built from, folded under the video as the steps fold their asks. */
function Program({ label, source }: { label: string; source: string }) {
  return (
    <details className="text-xs">
      <summary className="text-muted-foreground hover:text-foreground cursor-pointer select-none">{label}</summary>
      <pre className="bg-muted text-foreground mt-2 overflow-x-auto rounded-md p-3 text-[11px] leading-snug">{source}</pre>
    </details>
  );
}

/**
 * The graph this page reads, made in keasy on camera: the housing example's mapping, run in the
 * browser, and opened in Discover. Recorded by keasy's `make demo DEMO=housing-build`
 * (e2e/demos/housing-build.demo.ts), light only for now; loaded only when the reader plays it.
 */
function HowItWasBuilt() {
  return (
    <section className="flex flex-col gap-4 border-t pt-10">
      <h2 className="font-display text-2xl tracking-tight md:text-3xl">How it was built</h2>
      <p className="text-muted-foreground max-w-2xl leading-relaxed">
        The graph above is the one keasy builds from the INE&apos;s three tables and one fossil mapping. Here it is
        made in keasy: the mapping in the editor, run in the browser, and the graph opened to explore. The mapping
        and the shapes are below, as keasy read them.
      </p>
      <video
        className="w-full rounded-lg border"
        controls
        playsInline
        poster={asset("videos/housing-build/poster-light.webp")}
        preload="none"
        src={asset("videos/housing-build/light.mp4")}
      />
      <Program label="The mapping keasy ran (fossil)" source={MAPPING} />
      <Program label="The shapes it maps onto (ShEx), as the graph carries them" source={SHAPES} />
      <p className="text-muted-foreground text-xs">
        Recorded by keasy&apos;s own end-to-end demos:{" "}
        <a
          className="underline underline-offset-2 hover:text-foreground"
          href="https://github.com/Kanzo-Tech/keasy/blob/main/e2e/demos/housing-build.demo.ts"
          rel="noreferrer"
          target="_blank"
        >
          housing-build.demo.ts
        </a>
        .
      </p>
    </section>
  );
}

/**
 * What the graph made possible that a spreadsheet and a chart would not, each point something the
 * reader can open: the identifiers, the shapes and mapping folded above, the checks, the demo. Kept
 * to what is true of this story's graph; a claim about keasy in general belongs on its own pages.
 */
function WhatKeasyGave() {
  const link = "underline underline-offset-2 hover:text-foreground";
  return (
    <section className="flex flex-col gap-4 border-t pt-10">
      <h2 className="font-display text-2xl tracking-tight md:text-3xl">What keasy and semantics gave this story</h2>
      <p className="text-muted-foreground max-w-2xl leading-relaxed">
        A data story is usually a spreadsheet and a chart. This one is a graph, and each of these comes from that.
      </p>
      <ul className="text-muted-foreground flex max-w-2xl list-disc flex-col gap-4 ps-5 leading-relaxed">
        <li>
          <span className="text-foreground font-medium">One place, one identity.</span> The census, the rent index,
          the tourist count and the IGN&apos;s gazetteer are four publications that agree on one thing, the INE&apos;s
          code for each town, and not on its name: the census writes &ldquo;Palmas de Gran Canaria (Las)&rdquo;, the
          IGN &ldquo;Las Palmas de Gran Canaria&rdquo;. The mapping turns the code into one identifier per place, so
          every figure about a town hangs on the same node.
        </li>
        <li>
          <span className="text-foreground font-medium">Meaning written down, not assumed.</span> The shapes say what
          a province and a town carry and of what type, and that a rent index or a position may be missing, because
          the sources do not give one everywhere. The mapping is written against them: fossil reads the shapes as its
          types. Where a standard term exists it is used, schema.org&apos;s name, containedInPlace, latitude and
          longitude; the rest is the example&apos;s own vocabulary, because the INE publishes none.
        </li>
        <li>
          <span className="text-foreground font-medium">A graph that explains itself.</span> The graph this page
          downloads carries its shapes and an RML mapping from every column to the term it stands for, so whoever
          takes the files knows what <code>vacant</code> means without this page.
        </li>
        <li>
          <span className="text-foreground font-medium">Relations you can select.</span> A town is linked to its
          province and has a place, so the map in step 3 is the graph itself. Draw around a region and the figures
          follow, computed in your browser over the same files, with no server.
        </li>
        <li>
          <span className="text-foreground font-medium">Checkable end to end.</span> The sources are pinned by their
          sha256 in{" "}
          <a className={link} href="https://github.com/Kanzo-Tech/keasy/tree/main/infra/dev/examples/housing" rel="noreferrer" target="_blank">
            keasy&apos;s housing example
          </a>
          , and so is what is derived from them.{" "}
          <a className={link} href="https://github.com/Kanzo-Tech/keasy.github.io/blob/main/data/stories/housing/checks.sql" rel="noreferrer" target="_blank">
            The checks
          </a>{" "}
          fail when a sentence on this page stops being true of the graph, and the video above is recorded by
          keasy&apos;s own end-to-end tests, not edited.
        </li>
      </ul>
    </section>
  );
}

const RENT_ROSE: Pattern = [{ as: "town", type: "Municipality", where: "rentIndex >= 130" }];
const ONE_PROVINCE = (name: string): Pattern => [{ as: "province", type: "Province", where: `name = '${name}'` }];
const ONE_CITY = (name: string): Pattern => [{ as: "town", type: "Municipality", where: `name = '${name}'` }];
const perFlat = (as: string) => sql`sum(${field(as, "vacant")}) / sum(${field(as, "touristDwellings")})`;
const times = (n: number) => n.toLocaleString("en-GB", { maximumFractionDigits: 0 });

/**
 * The two blocks the story ends on, kept apart on purpose. *What the data say* has no adjective
 * and every sentence rests on a figure from the steps above, read again from the graph. *What we
 * think* is signed: it is Kanzo's position, and quotes only figures the page already shows.
 */
function Conclusions() {
  return (
    <StoryStep>
      <section className="flex flex-col gap-6 border-t pt-10">
        <h2 className="font-display text-2xl tracking-tight md:text-3xl">What the data say</h2>
        <ol className="text-muted-foreground flex max-w-2xl list-decimal flex-col gap-4 ps-5 leading-relaxed">
          <li>
            <span className="text-foreground font-medium">Empty homes are everywhere, not only in the emptied countryside.</span>{" "}
            <Read format={whole} relation={PROVINCES} value={sum("province.vacant")} /> homes stand empty,{" "}
            <Read format={pct} relation={PROVINCES} value={share("province")} /> of all of them. Ourense has{" "}
            <Read format={pct} relation={ONE_PROVINCE("Ourense")} value={share("province")} /> of its homes empty, and Madrid{" "}
            <Read format={pct} relation={ONE_PROVINCE("Madrid")} value={share("province")} />, but more than half of them,{" "}
            <Read format={whole} relation={RENT_TOWNS} value={sum("town.vacant")} />, are in the{" "}
            <Read format={whole} relation={RENT_TOWNS} value={count()} /> towns of over 10,000 people where the INE
            measures rent.
          </li>
          <li>
            <span className="text-foreground font-medium">Where homes are short, homes still stand empty.</span> In the{" "}
            <Read format={whole} relation={RENT_ROSE} value={count()} /> towns where rent has risen 30% or more since 2015,{" "}
            <Read format={whole} relation={RENT_ROSE} value={sum("town.vacant")} /> homes are empty:{" "}
            <Read format={pct} relation={RENT_ROSE} value={share("town")} /> of their homes.
          </li>
          <li>
            <span className="text-foreground font-medium">In the big cities, empty homes outnumber tourist flats.</span> The{" "}
            <Read format={whole} relation={BIG_CITIES} value={count()} /> cities of over 150,000 homes have{" "}
            <Read format={whole} relation={BIG_CITIES} value={sum("town.vacant")} /> empty homes and{" "}
            <Read format={whole} relation={BIG_CITIES} value={sum("town.touristDwellings")} /> tourist flats,{" "}
            <Read format={times} relation={BIG_CITIES} value={perFlat("town")} /> for each one. In Barcelona it is{" "}
            <Read format={times} relation={ONE_CITY("Barcelona")} value={perFlat("town")} />; in Málaga,{" "}
            <Read format={times} relation={ONE_CITY("Málaga")} value={perFlat("town")} />. The two counts are five years apart.
          </li>
          <li>
            <span className="text-foreground font-medium">“Empty” does not mean “available”.</span> The census reads the
            electricity meter, so a home awaiting works, an inheritance not yet shared out and a flat kept shut while its
            owner waits all count the same. The census cannot say how many of these homes could be lived in tomorrow.
          </li>
        </ol>

        <h2 className="font-display mt-6 text-2xl tracking-tight md:text-3xl">What we think</h2>
        <div className="text-muted-foreground flex max-w-2xl flex-col gap-4 leading-relaxed">
          <p>
            A home is a right before it is an asset. The data on this page say that millions of homes stand empty, more
            than half of them in towns of over 10,000 people, and that even where rents rose most, one home in ten
            stands shut. In every one of those towns, empty homes outnumber tourist flats. Public debate looks mostly
            at the tourist flats; the data ask us to look at the empty homes too.
          </p>
          <p>We propose four things.</p>
          <ol className="flex list-decimal flex-col gap-4 ps-5">
            <li>
              <span className="text-foreground font-medium">Know what the empty homes are.</span> A public register of
              empty homes in stretched housing markets, with the reason for each: for sale, under works, in probate or
              simply shut. Without it, every policy on empty homes legislates blind.
            </li>
            <li>
              <span className="text-foreground font-medium">Make a shut home in a city without homes cost.</span> Since{" "}
              <a
                className="underline underline-offset-2 hover:text-foreground"
                href="https://www.boe.es/buscar/act.php?id=BOE-A-2023-12203"
                rel="noreferrer"
                target="_blank"
              >
                Law 12/2023
              </a>
              , town councils may add up to 50% to the property tax of a home empty for over two years, up to 100%
              after three, and up to 50 points more for an owner with several empty homes in the town. It reaches only
              owners of four homes or more, and a council may choose not to use it. Councils in stretched markets should
              use it, the money should go to public housing, and the threshold should come down.
            </li>
            <li>
              <span className="text-foreground font-medium">Bring them back as affordable rent.</span> Public programmes
              that refurbish empty homes and let them at capped rents, with guarantees for the owner, starting with the
              large holders.
            </li>
            <li>
              <span className="text-foreground font-medium">Public, traceable data.</span> Anyone should be able to check
              every figure in the debate, as on this page. Housing policy is argued with estimates from interested
              parties; it should be argued with data that can be checked.
            </li>
          </ol>
          <p className="text-sm">— Kanzo</p>
        </div>
      </section>
    </StoryStep>
  );
}

export function HousingStory() {
  return (
    <StoryEngine story={STORY}>
      <div className="flex flex-col gap-16">
        <Step n={1} title="Spain counts millions of empty homes">
          <p className="text-muted-foreground max-w-2xl leading-relaxed">
            The 2021 census does not ask whether a home is empty: it reads the electricity meter. A home
            with no contract, or one that used less in a year than an average home of its town would in
            fifteen days, counts as empty.
          </p>
          <div className="grid gap-4 sm:grid-cols-3">
            <Figure label="Empty homes in Spain">
              <ChartStat format={whole} relation={PROVINCES} value={sum("province.vacant")} />
            </Figure>
            <Figure label="Share of all homes">
              <ChartStat format={pct} relation={PROVINCES} value={share("province")} />
            </Figure>
            <Figure label="Used only now and then">
              <ChartStat format={whole} relation={PROVINCES} value={sum("province.occasional")} />
            </Figure>
          </div>
          <SourceNote
            ask={ASKS.stock}
            note="The INE's first release, in June 2023, counted 3,837,328 empty homes; the table as the INE publishes it today counts the figure above, and this page reads the table."
            sources={[CENSUS]}
            story={STORY}
          />
        </Step>

        <Step n={2} title="By share, the countryside leads; by number, the big cities">
          <p className="text-muted-foreground max-w-2xl leading-relaxed">
            The share of empty homes by province. Galicia and inland Spain lead; Madrid, Barcelona and
            the Basque provinces are at the bottom. In homes, it turns around: Barcelona has more empty
            homes than any other province, and Madrid is third. Pick a province to see its figures.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Figure label="Empty homes in the provinces picked">
              <ChartStat format={whole} relation={PROVINCES} value={sum("province.vacant")} />
            </Figure>
            <Figure label="Share of their homes">
              <ChartStat format={pct} relation={PROVINCES} value={share("province")} />
            </Figure>
          </div>
          <ChartRoot height={900} margin={{ top: 4, right: 24, bottom: 32, left: 150 }} relation={PROVINCES}>
            <ChartBarX fill="var(--muted-foreground)" filterBy={null} opacity={0.25} sort={{ y: "-x" }} x={emptyPct("province")} y="province.name" />
            <ChartBarX fill="var(--primary)" sort={{ y: "-x" }} x={emptyPct("province")} y="province.name" />
            <ChartToggleY />
            <ChartHighlight />
            <ChartAxisX grid label="% of homes empty" />
            <ChartAxisY label={null} />
          </ChartRoot>
          <SourceNote
            ask={ASKS.byProvince}
            note="Provinces, not towns: the INE publishes towns of over 1,000 inhabitants only, and together the towns it leaves out have about a third of their homes empty. The 52 provinces (with Ceuta and Melilla) add up to Spain's total exactly."
            sources={[CENSUS]}
            story={STORY}
          />
        </Step>

        <Step n={3} title="Every town is a node, on the map, inside its province">
          <p className="text-muted-foreground max-w-2xl leading-relaxed">
            This is the graph the story is read from, as keasy draws it: 52 provinces and the 3,139
            towns the INE publishes, each at the point the IGN gives for its capital and linked to its
            province. A node grows with its empty homes. Draw around a region, or click a node, and the
            figures follow.
          </p>
          <div className="grid gap-4 sm:grid-cols-3">
            <Figure label="Towns selected">
              <ChartStat format={whole} relation={TOWNS} value={count()} />
            </Figure>
            <Figure label="Empty homes in them">
              <ChartStat format={whole} relation={TOWNS} value={sum("town.vacant")} />
            </Figure>
            <Figure label="Share of their homes">
              <ChartStat format={pct} relation={TOWNS} value={share("town")} />
            </Figure>
          </div>
          <HousingGraph />
          <SourceNote
            ask={ASKS.graph}
            note="Where a place is comes from the IGN's gazetteer: the population nucleus it marks as capital of the town or of the province. For 26 towns it marks none, and they are left off the map rather than placed by a guess; the count under the map says how many are on it."
            sources={[CENSUS, PLACES]}
            story={STORY}
          />
        </Step>

        <Step n={4} title="Where rents rose most, slightly fewer homes stand empty, but still many">
          <p className="text-muted-foreground max-w-2xl leading-relaxed">
            Every town of over 10,000 people: how much its rent has risen since 2015, against the share
            of its homes that stand empty. Drag over the chart to select towns; the figures follow.
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Figure label="Towns selected">
              <ChartStat format={whole} relation={RENT_TOWNS} value={count()} />
            </Figure>
            <Figure label="Empty homes in them">
              <ChartStat format={whole} relation={RENT_TOWNS} value={sum("town.vacant")} />
            </Figure>
            <Figure label="Share of their homes">
              <ChartStat format={pct} relation={RENT_TOWNS} value={share("town")} />
            </Figure>
            <Figure label="Used only now and then, apart">
              <ChartStat format={whole} relation={RENT_TOWNS} value={sum("town.occasional")} />
            </Figure>
          </div>
          <ChartRoot height={380} relation={RENT_TOWNS}>
            <ChartDot fill="var(--muted-foreground)" fillOpacity={0.2} filterBy={null} r={3} x="town.rentIndex" y={emptyPct("town")} />
            <ChartDot fill="var(--primary)" r={3} x="town.rentIndex" y={emptyPct("town")} />
            <ChartIntervalXY />
            <ChartHighlight />
            <ChartAxisX label="rent in 2024 (2015 = 100)" />
            <ChartAxisY grid label="% of homes empty" />
          </ChartRoot>
          <SourceNote
            ask={ASKS.rentTowns}
            note="The tie is weak: across these towns, the more rent rose, the lower the share empty, but only loosely (a correlation of −0.21). The Basque Country and Navarre have no rent index: the INE builds it from the state tax agency's records, and they collect their own taxes. Homes used only now and then are counted apart: 251 to 750 kWh a year, which the INE reads as one to three months of use. Second homes are likely among them, but the census does not say which home is what, and one used under fifteen days a year counts as empty."
            sources={[CENSUS, RENT]}
            story={STORY}
          />
        </Step>

        <Step n={5} title="In the big cities, empty homes outnumber tourist flats">
          <p className="text-muted-foreground max-w-2xl leading-relaxed">
            Cities of over 150,000 homes: the homes the census found empty, against the tourist flats
            the INE counted on the platforms. Pick a city.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Figure label="Empty homes per tourist flat">
              <ChartStat
                format={(n) => n.toFixed(1)}
                relation={BIG_CITIES}
                value={sql`sum(${field("town", "vacant")}) / sum(${field("town", "touristDwellings")})`}
              />
            </Figure>
            <Figure label="Tourist flats">
              <ChartStat format={whole} relation={BIG_CITIES} value={sum("town.touristDwellings")} />
            </Figure>
          </div>
          <ChartRoot height={420} margin={{ top: 4, right: 24, bottom: 32, left: 160 }} relation={BIG_CITIES}>
            <ChartBarX fill="var(--muted-foreground)" filterBy={null} opacity={0.25} sort={{ y: "-x" }} x="town.vacant" y="town.name" />
            <ChartBarX fill="var(--primary)" sort={{ y: "-x" }} x="town.vacant" y="town.name" />
            <ChartDot fill="var(--destructive)" r={4} x="town.touristDwellings" y="town.name" />
            <ChartToggleY />
            <ChartHighlight />
            <ChartAxisX grid label="empty homes (bars) · tourist flats (dots)" />
            <ChartAxisY label={null} />
          </ChartRoot>
          <SourceNote
            ask={ASKS.bigCities}
            note="The two counts are five years apart: empty homes on 1 January 2021, tourist flats in May 2026."
            sources={[CENSUS, TOURIST]}
            story={STORY}
          />
        </Step>

        <HowItWasBuilt />

        <WhatKeasyGave />

        <Conclusions />
      </div>
    </StoryEngine>
  );
}
