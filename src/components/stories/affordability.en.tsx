import { sum } from "@kanzo-tech/mosaic";

import {
  AffordabilityStory,
  BASE_YEAR,
  FIRST_YEAR,
  LAST_YEAR,
  ONE_REGION,
  ONE_YEAR,
  YEARS,
  effort,
  entry,
  rise,
  yearsOfPay,
  type AffordabilityCopy,
} from "./affordability";
import { Big, formats } from "./story-parts";
import { Read } from "./story-read";

// The affordability story in English: the same story as affordability.es.tsx, figure for figure.
// Every figure in a sentence is a `Read` over the graph; what a sentence says in words ("more than
// twice", "16 of 17", "five points") is a check in data/stories/affordability/checks.sql.

const { pct, one } = formats("en");
const link = "underline underline-offset-2 hover:text-foreground";
const strong = "text-foreground font-medium";
const plus = (n: number) => `+${pct(n)}`;
const years = (year: number) => (
  <Read format={one} relation={ONE_YEAR(year)} value={yearsOfPay("year")} />
);
const region = (code: string) => (
  <Read
    format={one}
    relation={ONE_REGION(code, [LAST_YEAR])}
    value={yearsOfPay("ry")}
  />
);
const regionRise = (code: string, property: string) => (
  <Read
    format={plus}
    relation={ONE_REGION(code, [BASE_YEAR, LAST_YEAR])}
    value={rise("ry", property, BASE_YEAR, LAST_YEAR)}
  />
);
const spainRise = (property: string, from: number, to: number) => (
  <Read
    format={plus}
    relation={YEARS}
    value={rise("year", property, from, to)}
  />
);

const copy: AffordabilityCopy = {
  sources: {
    appraised: {
      label: "MIVAU, appraised value of free-market housing",
      href: "https://datos.gob.es/es/catalogo/e05233601-valor-tasado-de-la-vivienda",
      reference: `quarterly, ${FIRST_YEAR}–2025, €/m²`,
      retrieved: "24 Dec 2026",
    },
    sales: {
      label: "INE, Housing Price Index, table 25171",
      href: "https://www.ine.es/jaxiT3/Tabla.htm?t=25171",
      reference: "quarterly, 2015 = 100",
      retrieved: "24 Dec 2026",
    },
    wages: {
      label: "INE, Annual Wage Structure Survey, table 28191",
      href: "https://www.ine.es/jaxiT3/Tabla.htm?t=28191",
      reference: `${FIRST_YEAR}–${LAST_YEAR}, gross annual earnings per worker`,
      retrieved: "24 Dec 2026",
    },
    wagesByAge: {
      label: "INE, Annual Wage Structure Survey by age, table 28189",
      href: "https://www.ine.es/jaxiT3/Tabla.htm?t=28189",
      reference: `${FIRST_YEAR}–${LAST_YEAR}, mean gross wage`,
      retrieved: "24 Dec 2026",
    },
    mortgages: {
      label: "INE, Mortgage statistics, tables 24457 and 24458",
      href: "https://www.ine.es/jaxiT3/Tabla.htm?t=24457",
      reference: "monthly, since 2009, mortgages on homes",
      retrieved: "24 Dec 2026",
    },
  },

  hero: {
    headline: (
      <>
        <Big
          format={one}
          relation={ONE_YEAR(LAST_YEAR)}
          value={yearsOfPay("year")}
        />{" "}
        years of pay for a home.
      </>
    ),
    body: (
      <>
        A home of 90 m², at the value appraisers put on it, costs{" "}
        {years(LAST_YEAR)} years of the median gross wage in {LAST_YEAR}: the
        pay half of all workers do not reach. Without eating, without paying
        rent, without spending anything. That is the official figure, and it
        says buying costs what it did in {BASE_YEAR}. This page crosses it with
        what sales actually fetch, with mortgage rates and with what a
        27-year-old earns. The answer changes.
      </>
    ),
    figures: {
      price: `A 90 m² home, appraised, ${LAST_YEAR}`,
      wage: `Median gross wage, ${LAST_YEAR}`,
    },
    note: "The wage is gross annual earnings per worker from the INE's Wage Structure Survey, part-time included, agriculture and domestic work not. We use the median, not the mean, which the highest pay pulls up. The 90 m² is a convention, a family flat's.",
  },

  official: {
    kicker: "The official figure",
    title: "Cheaper than in 2008, the same as in 2013.",
    body: (
      <>
        At its appraised value, a home cost {years(FIRST_YEAR)} years of pay in{" "}
        {FIRST_YEAR}, at the top of the bubble, and {years(BASE_YEAR)} in{" "}
        {BASE_YEAR}. In {LAST_YEAR}, {years(LAST_YEAR)}. Were this the only
        figure, housing would be no bigger a problem than in {BASE_YEAR}. Drag
        across the chart to pick years.
      </>
    ),
    axis: "years of the median gross wage",
    figures: { years: "Years of pay, in the years picked" },
    note: "Each point is the year's mean appraised value (the mean of its four quarters) times 90 m², over that year's median gross annual wage. The 2025 wage is not published yet, and we do not estimate it.",
  },

  thermometers: {
    kicker: "Two thermometers",
    title: "Sale prices rose more than twice as much as pay.",
    body: (
      <>
        Since {BASE_YEAR}, when they bottomed out, the prices actually paid in
        sales rose {spainRise("salesIndex", BASE_YEAR, LAST_YEAR)}. The
        appraised value rose {spainRise("appraisedPerM2", BASE_YEAR, LAST_YEAR)}
        , and the median wage {spainRise("wageMedian", BASE_YEAR, LAST_YEAR)}.
        In 2025 sales rose another {spainRise("salesIndex", LAST_YEAR, 2025)},
        and they now stand {spainRise("salesIndex", FIRST_YEAR, 2025)} above{" "}
        {FIRST_YEAR}. The headline depends on which thermometer you read.
      </>
    ),
    why: {
      title:
        "Why the appraised value and the sale price tell different stories",
      items: [
        <>
          <span className={strong}>An appraisal is a cautious opinion.</span> An
          appraiser sets it so the bank knows how much to lend, and the rule for
          appraisals,{" "}
          <a
            className={link}
            href="https://www.boe.es/buscar/act.php?id=BOE-A-2003-7473"
            rel="noreferrer"
            target="_blank"
          >
            Orden ECO/805/2003
          </a>
          , asks for prudence and for comparison with sales already closed. When
          prices rise fast, it lags.
        </>,
        <>
          <span className={strong}>A sale price is what is paid.</span> The
          INE&apos;s Housing Price Index comes from the sales signed before a
          notary, comparing like homes from one quarter to the next. It also
          counts the homes bought without a mortgage, which nobody appraises.
        </>,
        <>
          <span className={strong}>One is in euros and the other is not.</span>{" "}
          The index says how far a price moved, not what a home is worth. That
          is why step 1&apos;s years of pay come from the appraised value, the
          only one in euros, and why here the three series are set to 100 in{" "}
          {BASE_YEAR} to compare them. Had appraisals followed sales, step
          1&apos;s years of pay would have risen since {BASE_YEAR} instead of
          standing still.
        </>,
      ],
    },
    series: {
      sales: "Sale price (INE, HPI)",
      appraised: "Appraised value (MIVAU)",
      wage: "Median gross wage (INE, WSS)",
    },
    axis: `index, ${BASE_YEAR} = 100`,
    note: "Each line is its series' yearly mean, set to 100 in 2013. Pay ends in 2024, the last year published; prices in 2025.",
  },

  where: {
    kicker: "Where",
    title: (
      <>
        In the Balearic Islands,{" "}
        <Big
          format={one}
          relation={ONE_REGION("04", [LAST_YEAR])}
          value={yearsOfPay("ry")}
        />{" "}
        years of pay. In Extremadura, {region("11")}.
      </>
    ),
    body: (
      <>
        Spain&apos;s average hides two countries. In the Madrid region a home
        costs {region("13")} years of pay, and in the Canary Islands{" "}
        {region("05")}. In Castilla-La Mancha, {region("08")}. On the same
        appraised value as step 1, only the Balearic Islands, Madrid and the
        Canary Islands have added about a year or more since {BASE_YEAR}, and
        eleven regions have come down. Pick a region in the bars or in the graph
        and the figures become its own.
      </>
    ),
    axis: `years of the median gross wage, ${LAST_YEAR}`,
    figures: {
      years: "Years of pay in what is picked",
      price: "A 90 m² home, mean of what is picked",
    },
    note: "Price and pay are each region's own: a provincial price is never set against a regional wage. Ceuta and Melilla have prices but are not in the wage survey, so they are left out of the bars. The graph below is the one the page reads: each region linked to its years, and each year to Spain's.",
  },

  rise: {
    kicker: "The home or the pay",
    title: "In 16 of the 17 regions, homes rose faster than pay.",
    body: (
      <>
        Each point is a region: rightwards, how much its sale prices rose since{" "}
        {BASE_YEAR}; upwards, how much its median wage did. Below the diagonal,
        homes rose faster. In Madrid prices rose{" "}
        {regionRise("13", "salesIndex")} and pay{" "}
        {regionRise("13", "wageMedian")}; in the Balearic Islands,{" "}
        {regionRise("04", "salesIndex")} against{" "}
        {regionRise("04", "wageMedian")}. Only in Extremadura did pay rise more:{" "}
        {regionRise("11", "wageMedian")} against{" "}
        {regionRise("11", "salesIndex")}.
      </>
    ),
    axis: {
      x: `rise in sale prices, ${BASE_YEAR}–${LAST_YEAR}, %`,
      y: "rise in the median wage, %",
    },
    note: "Both rises are each region's own: its housing price index and its median wage in the survey, from 2013 to 2024.",
  },

  payment: {
    kicker: "The payment",
    title: "The same years of pay, five points more in payments.",
    body: (
      <>
        Almost nobody buys outright. With an 80 % mortgage at each year&apos;s
        mean rate and term, the payments on that home took{" "}
        <Read format={pct} relation={ONE_YEAR(2009)} value={effort("year")} />{" "}
        of the median wage in 2009,{" "}
        <Read format={pct} relation={ONE_YEAR(2021)} value={effort("year")} />{" "}
        in 2021 and{" "}
        <Read
          format={pct}
          relation={ONE_YEAR(LAST_YEAR)}
          value={effort("year")}
        />{" "}
        in {LAST_YEAR}. Between 2021 and {LAST_YEAR} the years of pay barely
        move; what changes is the mean interest rate, from{" "}
        <Read
          format={pct}
          relation={ONE_YEAR(2021)}
          value={sum("year.mortgageRate")}
        />{" "}
        to{" "}
        <Read
          format={pct}
          relation={ONE_YEAR(LAST_YEAR)}
          value={sum("year.mortgageRate")}
        />
        .
      </>
    ),
    axis: "% of the median gross wage",
    figures: { effort: "Payments over pay, in the years picked" },
    note: "The payments are those on a loan of 80 % of the appraised value, at the mean interest rate and term of the mortgages on homes constituted each year (INE), in equal monthly instalments. A convention to compare years, not anyone's mortgage. The mortgage statistics start in 2009.",
  },

  young: {
    kicker: "At 27",
    title: "Aged 25 to 29, the deposit is more than two years of pay.",
    body: (
      <>
        The bank lends 80 %. The other 20 %, plus taxes and fees of about 10 %,
        has to be saved: on the median wage, that is{" "}
        <Read
          format={one}
          relation={ONE_YEAR(LAST_YEAR)}
          value={entry("year")}
        />{" "}
        years of pay, all of it. On the mean wage of 25- to 29-year-olds, the
        payments take{" "}
        <Read
          format={pct}
          relation={ONE_YEAR(LAST_YEAR)}
          value={effort("year", "wage25to29")}
        />{" "}
        of pay, against{" "}
        <Read
          format={pct}
          relation={ONE_YEAR(LAST_YEAR)}
          value={effort("year")}
        />{" "}
        of the median.
      </>
    ),
    series: {
      young: "On the mean wage at 25 to 29",
      median: "On everyone's median wage",
    },
    axis: "% of gross pay",
    figures: {
      effort: `Payments over pay at 25 to 29, ${LAST_YEAR}`,
      entry: `Deposit, in years of that pay, ${LAST_YEAR}`,
    },
    note: "By age, the INE publishes the mean and not the median, and for Spain alone. The 10 % in taxes and fees is an approximation: the transfer tax runs from 6 % to 11 % by region.",
  },

  limits: {
    title: "What these data do not say",
    items: [
      "An appraised value is not what is paid. The INE's sale price is, but only as an index, without euros.",
      "The wage is per worker, not per household: a couple on two wages takes half as long.",
      "The 90 m², the 80 % mortgage and the 10 % in fees are conventions to compare years and regions, not anyone's case.",
      `The last wage published is for ${LAST_YEAR}. For 2025 there are prices and no pay, and nothing is divided by an estimated wage.`,
      "Everything is by region: within one, a capital and a village tell different stories.",
      "A yearly mean smooths the quarters: one quarter's peak does not show.",
    ],
  },

  opinion: {
    kicker: "What we think · Opinion, signed by Kanzo",
    title: "A home cannot cost a decade of pay.",
    body: (
      <>
        <p>
          The data on this page say the official figure falls short: the price
          paid rose more than twice as much as pay since 2013, in 16 of 17
          regions homes outran wages, and in the Balearic Islands and Madrid an
          average home already costs more than ten years of a whole wage. Those
          starting out earn less than the median and need years for the deposit
          alone.
        </p>
        <p>We propose three things.</p>
        <ol className="flex list-decimal flex-col gap-4 ps-5">
          <li>
            <span className={strong}>Measure with what is paid.</span> Sale
            prices exist, deed by deed, at notaries and land registries. They
            should be published in euros, by municipality, as open data, and not
            only as an index.
          </li>
          <li>
            <span className={strong}>Set a target anyone can check.</span> The
            years of pay a home costs, by region, as a public indicator of
            housing policy, with the goal of bringing them down and not only of
            building more.
          </li>
          <li>
            <span className={strong}>
              Public housing where the indicator soars.
            </span>{" "}
            Where a home costs more than eight years of pay, the answer cannot
            only be a longer mortgage: it takes public, affordable rent.
          </li>
        </ol>
        <p className="text-sm">— Kanzo</p>
      </>
    ),
  },

  how: {
    kicker: "How we know",
    title: "No source says it alone. The answer comes from crossing them.",
    body: (
      <>
        Six official tables from the Ministry of Housing and the INE, each
        pinned by its sha256, are joined by each region&apos;s code and by year
        into one graph, with the same fossil program keasy runs. The checks in{" "}
        <a
          className={link}
          href="https://github.com/Kanzo-Tech/keasy.github.io/blob/main/data/stories/affordability/checks.sql"
          rel="noreferrer"
          target="_blank"
        >
          checks.sql
        </a>{" "}
        fail when a sentence on this page stops holding in the graph. The
        mapping and the shapes are below.
      </>
    ),
    mapping: "The mapping that wrote the graph (fossil)",
    shapes: "The shapes it maps onto (ShEx), as the graph carries them",
  },
};

export function AffordabilityStoryEn() {
  return <AffordabilityStory copy={copy} locale="en" />;
}
