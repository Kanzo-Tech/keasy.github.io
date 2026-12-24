import { sum } from "@kanzo-tech/mosaic";

import {
  AffordabilityStory,
  BANK_YEAR,
  BASE_YEAR,
  FIRST_YEAR,
  LAST_YEAR,
  ONE_REGION,
  ONE_YEAR,
  PAID_YEARS,
  PEAK_YEAR,
  SALES_YEAR,
  SURVEY_YEAR,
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
// three times", "all 17", "seven points") is a check in data/stories/affordability/checks.sql.

const { pct, one } = formats("en");
const link = "underline underline-offset-2 hover:text-foreground";
const strong = "text-foreground font-medium";
const plus = (n: number) => `+${pct(n)}`;
/** The current year as far as it is published: its first two quarters. */
const NOW = `January to June ${LAST_YEAR}`;
const NOW_SHORT = `Jan–Jun ${LAST_YEAR}`;
const years = (year: number) => (
  <Read format={one} relation={ONE_YEAR(year)} value={yearsOfPay("year")} />
);
const bankYears = (year: number) => (
  <Read
    format={one}
    relation={ONE_YEAR(year)}
    value={sum("year.priceToIncome")}
  />
);
const bankEffort = (year: number) => (
  <Read
    format={pct}
    relation={ONE_YEAR(year)}
    value={sum("year.householdEffort")}
  />
);
const region = (code: string, year = LAST_YEAR) => (
  <Read
    format={one}
    relation={ONE_REGION(code, [year])}
    value={yearsOfPay("ry")}
  />
);
const regionRise = (code: string, property: string) => (
  <Read
    format={plus}
    relation={ONE_REGION(code, [BASE_YEAR, SALES_YEAR])}
    value={rise("ry", property, BASE_YEAR, SALES_YEAR)}
  />
);
const spainRise = (property: string, from: number, to: number) => (
  <Read
    format={plus}
    relation={PAID_YEARS}
    value={rise("year", property, from, to)}
  />
);
const effortIn = (year: number, wage?: string) => (
  <Read format={pct} relation={ONE_YEAR(year)} value={effort("year", wage)} />
);
const rateIn = (year: number) => (
  <Read
    format={pct}
    relation={ONE_YEAR(year)}
    value={sum("year.mortgageRate")}
  />
);

const copy: AffordabilityCopy = {
  sources: {
    appraised: {
      label: "MIVAU, appraised value of free-market housing",
      href: "https://datos.gob.es/es/catalogo/e05233601-valor-tasado-de-la-vivienda",
      reference: `quarterly, 1995–${LAST_YEAR} Q2, €/m²`,
      retrieved: "24 Dec 2026",
    },
    sales: {
      label: "INE, Housing Price Index, table 25171",
      href: "https://www.ine.es/jaxiT3/Tabla.htm?t=25171",
      reference: `quarterly, 2007–${SALES_YEAR}, 2015 = 100`,
      retrieved: "24 Dec 2026",
    },
    salary: {
      label: "INE, Quarterly Labour Cost Survey, table 59392",
      href: "https://www.ine.es/jaxiT3/Tabla.htm?t=59392",
      reference: `quarterly, ${FIRST_YEAR}–${LAST_YEAR} Q3, wage cost per worker and month`,
      retrieved: "24 Dec 2026",
    },
    bank: {
      label: "Banco de España, housing market indicators (si_1_5)",
      href: "https://www.bde.es/webbe/es/estadisticas/compartido/datos/csv/si_1_5.csv",
      reference: `quarterly, ${BANK_YEAR}–${LAST_YEAR} Q2, median household`,
      retrieved: "24 Dec 2026",
    },
    wages: {
      label: "INE, Annual Wage Structure Survey, table 28191",
      href: "https://www.ine.es/jaxiT3/Tabla.htm?t=28191",
      reference: `2008–${SURVEY_YEAR}, gross annual earnings per worker`,
      retrieved: "24 Dec 2026",
    },
    wagesByAge: {
      label: "INE, Annual Wage Structure Survey by age, table 28189",
      href: "https://www.ine.es/jaxiT3/Tabla.htm?t=28189",
      reference: `2008–${SURVEY_YEAR}, mean gross wage`,
      retrieved: "24 Dec 2026",
    },
    mortgages: {
      label: "INE, Mortgage statistics, tables 24457 and 24458",
      href: "https://www.ine.es/jaxiT3/Tabla.htm?t=24457",
      reference: "monthly, from 2009, mortgages on homes",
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
        A 90 m² home, at the value appraisers give it, costs {years(LAST_YEAR)}{" "}
        years of a worker&apos;s mean gross pay in {NOW}. Without eating,
        without paying rent, without spending anything. In {FIRST_YEAR} it was{" "}
        {years(FIRST_YEAR)}; at the top of the bubble, in {PEAK_YEAR},{" "}
        {years(PEAK_YEAR)}. Today it is the highest since 2010. This page
        crosses that price with what sales actually fetch, with forty years of
        the Banco de España&apos;s data, with each region, with the mortgage
        rate and with what someone aged 27 earns.
      </>
    ),
    figures: {
      price: `A 90 m² home, appraised, ${NOW_SHORT}`,
      wage: `Mean gross pay per worker, ${NOW_SHORT}, a year`,
    },
    note: `Pay is the wage cost per worker and month of the INE's Quarterly Labour Cost Survey, times twelve: gross pay, extra payments included, in industry, construction and services. It is the only wage survey that runs from ${FIRST_YEAR} to this year. It is a mean: the median, which only the Wage Structure Survey gives and only to ${SURVEY_YEAR}, is lower. ${LAST_YEAR} is its first two quarters, the ones published; half a year's pay comes out 1 % under the whole year's, because one of the two extra payments falls in December. The 90 m² are a convention, a family flat's.`,
  },

  official: {
    kicker: "Forty years",
    title: (
      <>
        In {BANK_YEAR}, {bankYears(BANK_YEAR)} years of income. Today,{" "}
        {bankYears(LAST_YEAR)}.
      </>
    ),
    body: (
      <>
        Since {BANK_YEAR} the Banco de España has worked out how many years of
        the median household&apos;s income a home costs: {bankYears(BANK_YEAR)}{" "}
        in {BANK_YEAR}, {bankYears(1991)} in 1991, {bankYears(PEAK_YEAR)} in{" "}
        {PEAK_YEAR} and {bankYears(LAST_YEAR)} in {NOW}. Our count, with one
        worker&apos;s pay instead of a household&apos;s income, starts in{" "}
        {FIRST_YEAR} and draws the same: {years(FIRST_YEAR)} years,{" "}
        {years(PEAK_YEAR)} in the bubble, {years(2015)} in 2015 and{" "}
        {years(LAST_YEAR)} now. Two bubbles and a third climb. Drag across the
        chart to pick years.
      </>
    ),
    series: {
      ours: "Years of a worker's pay (INE and MIVAU)",
      bank: "Years of the median household's income (Banco de España)",
    },
    axis: "years",
    figures: { years: "Years of pay, in the years picked" },
    note: `Our line is each year's mean appraised value (the mean of its quarters) times 90 m², over that year's mean gross pay. The Banco de España's is its own indicator: a free-market home of 93.75 m² over the median household's estimated gross income. They measure different things (another floor area, a household's income rather than a worker's pay), so one line's height is not compared with the other's; their stretches are, and the two mark the same stretches: up to 2007, down to 2013, and up again since 2021. Before ${BANK_YEAR} there is no comparable official series.`,
  },

  thermometers: {
    kicker: "Two thermometers",
    title:
      "Since 2013, the sale price has risen more than three times as much as pay.",
    body: (
      <>
        From {BASE_YEAR}, when it bottomed out, to {SALES_YEAR}, the
        index&apos;s last full year, the price of actual sales rose{" "}
        {spainRise("salesIndex", BASE_YEAR, SALES_YEAR)}. The appraised value
        rose {spainRise("appraisedPerM2", BASE_YEAR, SALES_YEAR)}, and pay{" "}
        {spainRise("salary", BASE_YEAR, SALES_YEAR)}. In {SALES_YEAR} sales
        already stand {spainRise("salesIndex", PEAK_YEAR, SALES_YEAR)} above{" "}
        {PEAK_YEAR}. Step 1&apos;s years of pay come from the appraised value,
        which lags: on the sale price, they would be more.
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
          is why the years of pay come from the appraised value, the only one in
          euros, and why here the three series are set to 100 in {BASE_YEAR} to
          compare them. Had appraisals followed sales, today&apos;s years of pay
          would be past the bubble&apos;s.
        </>,
      ],
    },
    series: {
      sales: "Sale price (INE, HPI)",
      appraised: "Appraised value (MIVAU)",
      wage: "Mean gross pay (INE, Labour Cost Survey)",
    },
    axis: `index, ${BASE_YEAR} = 100`,
    note: `Each line is its series' yearly mean, set to 100 in ${BASE_YEAR}. The sale price index starts in 2007 and has no quarter of ${LAST_YEAR} yet; the appraised value and pay reach ${NOW}.`,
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
        Spain&apos;s mean hides two countries. In the Community of Madrid a home
        costs {region("13")} years of pay, in the Canary Islands {region("05")}{" "}
        and in the Basque Country {region("16")}. In Castilla-La Mancha,{" "}
        {region("08")}. The Balearic Islands are the only region already past
        their {PEAK_YEAR} peak, when a home cost {region("04", PEAK_YEAR)}. Pick
        a region in the bars or draw around it on the map, and the line below
        counts its years from 2000 to now; the map&apos;s timeline narrows the
        years.
      </>
    ),
    axis: `years of mean gross pay, ${NOW_SHORT}`,
    figures: {
      years: "Years of pay in what is picked",
      price: "A 90 m² home, mean of what is picked",
    },
    trend: {
      axis: "years of mean gross pay, 2000–2026",
      chosen: "What is picked",
      all: "All 17 regions together",
    },
    note: "Price and pay are each region's own: a provincial price is never set against a regional wage. Ceuta and Melilla have prices but are not in the labour cost survey, so they are left out of the bars. The map is the graph the page reads: each region at its capital's point (IGN), with its years on it, and Spain's on Madrid. The timeline counts every vertex by year; pick or play years, and the map keeps theirs.",
  },

  rise: {
    kicker: "The home or the pay",
    title: "In all 17 regions, homes rose more than pay.",
    body: (
      <>
        Each dot is a region: to the right, how much the sale price rose from{" "}
        {BASE_YEAR} to {SALES_YEAR}; up, how much pay did. Below the diagonal,
        the home rose more, and every region is there. In Madrid prices rose{" "}
        {regionRise("13", "salesIndex")} and pay {regionRise("13", "salary")};
        in the Balearic Islands, {regionRise("04", "salesIndex")} against{" "}
        {regionRise("04", "salary")}. Where they are closest, in Extremadura,
        prices rose {regionRise("11", "salesIndex")} and pay{" "}
        {regionRise("11", "salary")}.
      </>
    ),
    axis: {
      x: `rise in the sale price, ${BASE_YEAR}–${SALES_YEAR}, %`,
      y: "rise in mean gross pay, %",
    },
    note: `Both rises are each region's own: its housing price index and its wage cost per worker, from ${BASE_YEAR} to ${SALES_YEAR}, the index's last full year.`,
  },

  payment: {
    kicker: "The payment",
    title: "Since 2021, the payment has risen seven points.",
    body: (
      <>
        Hardly anyone pays cash. On an 80 % mortgage at each year&apos;s mean
        rate and term, that home&apos;s payments took {effortIn(2009)} of pay in
        2009, {effortIn(2021)} in 2021 and {effortIn(LAST_YEAR)} in {NOW}: the
        years of pay rose, from {years(2021)} to {years(LAST_YEAR)}, and so did
        the mean rate, from {rateIn(2021)} to {rateIn(LAST_YEAR)}. The Banco de
        España keeps the same count for the median household since {BANK_YEAR}:
        in 1990, payments took {bankEffort(1990)} of its income; in 2021,{" "}
        {bankEffort(2021)}; today, {bankEffort(LAST_YEAR)}.
      </>
    ),
    series: {
      ours: "Over a worker's pay (INE and MIVAU)",
      bank: "Over the median household's income (Banco de España)",
    },
    axis: "% of pay or of income",
    figures: { effort: "Payments over pay, in the years picked" },
    note: "Our payment is that of a loan of 80 % of the appraised value, at the mean rate and term of the mortgages on homes constituted each year (INE), in equal monthly instalments, over mean gross pay; the mortgage statistics start in 2009. The Banco de España's is its \"theoretical effort\": the first year's payments on a standard 80 % loan, over the median household's disposable income. Both are conventions to compare years, not anyone's mortgage.",
  },

  young: {
    kicker: "At 27",
    title: "Aged 25 to 29, the deposit is more than two years of pay.",
    body: (
      <>
        The bank lends 80 %. The other 20 %, plus taxes and fees of about 10 %,
        has to be saved. In {SURVEY_YEAR}, the last year of the survey that
        gives the median and pay by age, on the median wage that is{" "}
        <Read
          format={one}
          relation={ONE_YEAR(SURVEY_YEAR)}
          value={entry("year", "wageMedian")}
        />{" "}
        years of pay, all of it. On the mean wage of 25- to 29-year-olds, the
        payments take{" "}
        <Read
          format={pct}
          relation={ONE_YEAR(SURVEY_YEAR)}
          value={effort("year", "wage25to29")}
        />{" "}
        of pay, against{" "}
        <Read
          format={pct}
          relation={ONE_YEAR(SURVEY_YEAR)}
          value={effort("year", "wageMedian")}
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
      effort: `Payments over pay at 25 to 29, ${SURVEY_YEAR}`,
      entry: `Deposit, in years of that pay, ${SURVEY_YEAR}`,
    },
    note: "This step uses the Wage Structure Survey, the only one with the median and pay by age, which reaches 2024. By age, the INE publishes the mean and not the median, and for Spain alone. The 10 % in taxes and fees is an approximation: the transfer tax runs from 6 % to 11 % by region.",
  },

  limits: {
    title: "What these data do not say",
    items: [
      "An appraised value is not what is paid. The INE's sale price is, but only as an index, without euros.",
      "Pay is the mean per worker, not the median nor a household's income: a couple on two wages takes half as long, and half of workers earn less than the mean.",
      "The 90 m², the 80 % mortgage and the 10 % in fees are conventions to compare years and regions, not anyone's case.",
      `${LAST_YEAR} is its first two quarters, the ones published. The INE's sale price has none yet.`,
      "Before 2000 there is only the Banco de España's series, for Spain and per household: the regions start in 2000.",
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
          The data on this page say homes are pulling away from pay again: they
          cost what they had not since 2010, the price paid rose more than three
          times as much as pay since 2013, in all 17 regions homes outran wages,
          and in the Balearic Islands and Madrid an average home already costs
          ten years of a whole wage or more. Those starting out earn less than
          the median and need years for the deposit alone.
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
        Nine official tables from the INE, the Ministry of Housing, the Banco de
        España and the IGN, each pinned by its sha256, are joined by each
        region&apos;s code and by year into one graph, with the same fossil
        program keasy runs. The checks in{" "}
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
