import { sum } from "@kanzo-tech/mosaic";

import {
  AffordabilityStory,
  BANK_YEAR,
  BASE_YEAR,
  DEMOCRACY_YEAR,
  FIRST_YEAR,
  LAST_YEAR,
  NOTARY_YEAR,
  ONE_REGION,
  ONE_YEAR,
  PAID_YEARS,
  PEAK_YEAR,
  SALES_YEAR,
  SURVEY_YEAR,
  cashShare,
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

const { pct, one, whole } = formats("en");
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
const oecd = (year: number) => (
  <Read
    format={whole}
    relation={ONE_YEAR(year)}
    value={sum("year.oecdPriceToIncome")}
  />
);
const cash = (year: number) => (
  <Read format={pct} relation={ONE_YEAR(year)} value={cashShare("year")} />
);
const regionCash = (code: string) => (
  <Read
    format={pct}
    relation={ONE_REGION(code, [NOTARY_YEAR])}
    value={cashShare("ry")}
  />
);
const companies = (year: number) => (
  <Read
    format={pct}
    relation={ONE_YEAR(year)}
    value={sum("year.companyBuyers")}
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
    oecd: {
      label: "OECD, Analytical house price indicators",
      href: "https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ&df[id]=DSD_AN_HOUSE_PRICES%40DF_HOUSE_PRICES&df[ag]=OECD.ECO.MPD",
      reference: `quarterly, Spain, ${DEMOCRACY_YEAR}–${LAST_YEAR} Q2, 2015 = 100`,
      retrieved: "26 Dec 2026",
    },
    notaries: {
      label: "Notariado's Statistical Information Centre, annex of tables",
      href: "https://www.notariado.org/liferay/c/document_library/get_file?uuid=0c5f46fe-5c57-4a02-8a18-6ed5b70ac0c3&groupId=2289837",
      reference: `annual, 2007–${NOTARY_YEAR} (${NOTARY_YEAR} provisional), home sales and loans to buy one`,
      retrieved: "26 Dec 2026",
    },
    buyers: {
      label: "INE, Property Transfer Statistics, table 50272",
      href: "https://www.ine.es/jaxiT3/Tabla.htm?t=50272",
      reference: `annual, 2007–${NOTARY_YEAR}, home sales by seller and holder`,
      retrieved: "26 Dec 2026",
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
        crosses that price with income since {DEMOCRACY_YEAR}, with what sales
        actually fetch, with each region, with how many buy without a mortgage
        and with what someone aged 27 earns.
      </>
    ),
    figures: {
      price: `A 90 m² home, appraised, ${NOW_SHORT}`,
      wage: `Mean gross pay per worker, ${NOW_SHORT}, a year`,
    },
    note: `Pay is the wage cost per worker and month of the INE's Quarterly Labour Cost Survey, times twelve: gross pay, extra payments included, in industry, construction and services. It is the only wage survey that runs from ${FIRST_YEAR} to this year. It is a mean: the median, which only the Wage Structure Survey gives and only to ${SURVEY_YEAR}, is lower. ${LAST_YEAR} is its first two quarters, the ones published; half a year's pay comes out 1 % under the whole year's, because one of the two extra payments falls in December. The 90 m² are a convention, a family flat's.`,
  },

  official: {
    kicker: `Since ${DEMOCRACY_YEAR}`,
    title: "Against income, a home costs more than twice what it did in 1982.",
    body: (
      <>
        The OECD has set house prices against disposable income per head since
        the 1970s, in an index worth 100 in 2015. In the Transition, in 1978, it
        reached {oecd(1978)}; with the crisis of the eighties it fell to{" "}
        {oecd(1982)} in 1982. The first bubble took it to {oecd(1991)} in 1991,
        the second to {oecd(PEAK_YEAR)} in {PEAK_YEAR}, the crisis brought it
        down to {oecd(2015)} in 2015, and in {NOW} it stands at{" "}
        {oecd(LAST_YEAR)}, the highest since 2010. In years of pay, our count
        from {FIRST_YEAR}: {years(FIRST_YEAR)} years, {years(PEAK_YEAR)} in the
        bubble, {years(2015)} in 2015 and {years(LAST_YEAR)} now. The Banco de
        España, in years of the median household&apos;s income:{" "}
        {bankYears(BANK_YEAR)} in {BANK_YEAR}, {bankYears(PEAK_YEAR)} in{" "}
        {PEAK_YEAR} and {bankYears(LAST_YEAR)} today. Drag across the chart to
        pick years.
      </>
    ),
    switch: `The dotted line marks ${BANK_YEAR}: until 1986 the OECD uses prices in the Madrid area (Banco Hipotecario), and from ${BANK_YEAR} Spain's. Part of that year's jump is the change of source, not the market.`,
    axis: "house price / income per head, 2015 = 100",
    figures: { years: "Years of pay, in the years picked" },
    note: `It is the OECD's price-to-income index: the index of nominal house prices over nominal disposable income per head, seasonally adjusted, 2015 = 100; each year is the mean of its quarters. It does not say how many years a home costs, but how much more or less than in 2015. Years of pay are the appraised value of 90 m² over mean gross pay, and the Banco de España's a home of 93.75 m² over the median household's income: three different measures that mark the same stretches. There are no regional prices before 1995 and no pay before ${FIRST_YEAR}, so the regions start in ${FIRST_YEAR}; nothing is filled in or spliced.`,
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
        a region in the bars and the graph below lights its years, from{" "}
        {FIRST_YEAR} to now.
      </>
    ),
    axis: `years of mean gross pay, ${NOW_SHORT}`,
    figures: {
      years: "Years of pay in what is picked",
      price: "A 90 m² home, mean of what is picked",
    },
    graph: (
      <>
        The graph the page reads, drawn as a chart: each point is a region in a
        year, as high as the years of pay a home cost that year, and each year
        is joined to the next, so each region is a line from {FIRST_YEAR} to{" "}
        {NOW}. Spain is the line in another colour, and each vertical stroke
        joins a region to Spain in the same year: how far it is from the mean.
      </>
    ),
    note: "Price and pay are each region's own: a provincial price is never set against a regional wage. Ceuta and Melilla have prices but are not in the labour cost survey, so they are left out of the bars and the graph. In the graph, across is the year and up the years of pay; the regions, with no year of their own, are not drawn.",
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

  buyers: {
    kicker: "Who can buy",
    title: "Almost half of homes are bought without a mortgage.",
    body: (
      <>
        According to the notaries, in {NOTARY_YEAR} {cash(NOTARY_YEAR)} of homes
        were bought without a mortgage loan. It is not a peak: in {PEAK_YEAR},
        with easy credit, it was {cash(PEAK_YEAR)}; in {BASE_YEAR}, with none,{" "}
        {cash(BASE_YEAR)}. It has fallen since, with a rise in 2023 (
        {cash(2023)}). Today more buy without a mortgage than in the bubble, and
        fewer than in the crisis. By region, {regionCash("10")} in the Valencian
        Community and {regionCash("08")} in Castilla-La Mancha;{" "}
        {regionCash("16")} in the Basque Country and {regionCash("13")} in
        Madrid. Companies buy {companies(NOTARY_YEAR)} of homes, against{" "}
        {companies(BASE_YEAR)} in {BASE_YEAR}: they are not what is growing. Who
        pays without a mortgage, these data do not say: someone selling another
        home, an inheritance, an investor or a buyer from abroad.
      </>
    ),
    series: {
      cash: "Bought without a mortgage (notaries)",
      companies: "Homes a company buys (INE)",
    },
    axis: "% of home sales",
    regionsAxis: `% bought without a mortgage, ${NOTARY_YEAR}`,
    figures: {
      cash: `Bought without a mortgage, ${NOTARY_YEAR}`,
      companies: `Homes a company buys, ${NOTARY_YEAR}`,
    },
    note: `Purchases without a mortgage are the home sales signed before a notary in the year less the mortgage loans signed before a notary to buy a home: two counts from the same notaries, not each sale matched to its loan, and the figure the notaries themselves give. ${NOTARY_YEAR} is provisional. Subtracting the INE's mortgages from its sales does not work: in ${PEAK_YEAR} it gives more mortgages than sales, since it also counts refinancing and developers' loans. What a company buys is from the INE's Property Transfer Statistics: the homes bought whose new holder is a legal person.`,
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
        years of pay, all of it. With an 80 % mortgage at that year&apos;s mean
        rate and term, on the mean wage of 25- to 29-year-olds the payments take{" "}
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
      "Purchases without a mortgage count deeds, not people: they do not say who buys that way or with what money.",
      `${LAST_YEAR} is its first two quarters, the ones published. The INE's sale price has none yet.`,
      `From ${DEMOCRACY_YEAR} to 1999 there are no years of pay: only the OECD's index, for Spain, and until 1986 with prices in the Madrid area. The regions start in ${FIRST_YEAR}.`,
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
        Eleven tables from the INE, the Ministry of Housing, the Banco de
        España, the OECD and the Notariado, each pinned by its sha256, are
        joined by each region&apos;s code and by year into one graph, with the
        same fossil program keasy runs. The checks in{" "}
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
