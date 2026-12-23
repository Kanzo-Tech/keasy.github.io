import { count, sum } from "@kanzo-tech/mosaic";

import {
  BIG_CITIES,
  Big,
  HousingStory,
  ONE_CITY,
  ONE_PROVINCE,
  POOREST,
  PROVINCES,
  RENT_ROSE,
  RENT_TOWNS,
  RICHEST,
  TENURE_TOWNS,
  TOWNS,
  formats,
  perHundredRenting,
  perTouristFlat,
  share,
  type HousingCopy,
} from "./housing";
import { Read } from "./story-read";

// The housing story in English. Every figure in a sentence is a `Read` over the graph; what a
// sentence says in words ("more than half", "three times", "in every one") is a check in
// data/stories/housing/checks.sql. The Spanish copy, housing.es.tsx, says the same thing.

const { pct, whole, one } = formats("en");
const link = "underline underline-offset-2 hover:text-foreground";
const strong = "text-foreground font-medium";

const copy: HousingCopy = {
  sources: {
    census: {
      label: "INE, Census 2021, table 59531",
      href: "https://www.ine.es/jaxi/Tabla.htm?tpx=59531&L=0",
      reference: "1 January 2021",
      retrieved: "21 Dec 2026",
    },
    tenure: {
      label: "INE, Census 2021, households by tenure, table 59529",
      href: "https://www.ine.es/jaxi/Tabla.htm?tpx=59529&L=0",
      reference: "1 January 2021",
      retrieved: "23 Dec 2026",
    },
    income: {
      label: "INE, Household Income Distribution Atlas",
      href: "https://www.ine.es/dyngs/INEbase/es/operacion.htm?c=Estadistica_C&cid=1254736177088&menu=ultiDatos&idp=1254735976608",
      reference: "2024, mean net income per household",
      retrieved: "23 Dec 2026",
    },
    rent: {
      label: "INE, Rental Housing Price Index, table 59060",
      href: "https://www.ine.es/jaxiT3/Tabla.htm?t=59060",
      reference: "2024, 2015 = 100",
      retrieved: "21 Dec 2026",
    },
    tourist: {
      label: "INE, Tourist dwellings in Spain (experimental), table 39363",
      href: "https://www.ine.es/jaxiT3/Tabla.htm?t=39363",
      reference: "May 2026",
      retrieved: "21 Dec 2026",
    },
    places: {
      label:
        "IGN, Nomenclátor Geográfico de Municipios y Entidades de Población, population nuclei",
      href: "https://api-features.ign.es/collections/nuc",
      reference: "capitals of towns and provinces",
      retrieved: "23 Dec 2026",
    },
  },

  hero: {
    headline: (
      <>
        <Big
          format={whole}
          relation={PROVINCES}
          value={sum("province.vacant")}
        />{" "}
        empty homes. And you can&apos;t find a flat.
      </>
    ),
    body: (
      <>
        If Spain has millions of empty homes, why is it so hard to find one? It
        is not a rhetorical question. We answer it with the INE&apos;s and the
        IGN&apos;s own data, joined into one graph, and every figure on this
        page can be checked. The census does not ask whether a home is empty: it
        reads the electricity meter. A home with no contract, or one that used
        less in a year than an average home of its town would in fifteen days,
        counts as empty.
      </>
    ),
    figures: {
      share: "Share of all homes",
      occasional: "Used only now and then, apart",
    },
    note: "The INE's first release, in June 2023, counted 3,837,328 empty homes; the table as the INE publishes it today counts the figure above, and this page reads the table.",
  },

  myth: {
    kicker: "The myth",
    quote: "“They are in villages where nobody lives.”",
    title: "No. More than half are in towns of over 10,000 people.",
    body: (
      <>
        <Read format={whole} relation={RENT_TOWNS} value={sum("town.vacant")} />{" "}
        of the{" "}
        <Read
          format={whole}
          relation={PROVINCES}
          value={sum("province.vacant")}
        />{" "}
        empty homes are in the{" "}
        <Read format={whole} relation={RENT_TOWNS} value={count()} /> towns of
        over 10,000 people where the INE measures rent. By share, Lugo and
        Ourense lead, with{" "}
        <Read
          format={pct}
          relation={ONE_PROVINCE("Ourense")}
          value={share("province")}
        />{" "}
        of Ourense&apos;s homes empty. By number, Barcelona is the province with
        the most:{" "}
        <Read
          format={whole}
          relation={ONE_PROVINCE("Barcelona")}
          value={sum("province.vacant")}
        />
        . Madrid is third. This is the graph the story is read from: every town
        a node at the IGN&apos;s point for it, linked to its province, growing
        with its empty homes. Draw around a region, or click a node, and the
        figures follow.
      </>
    ),
    figures: {
      towns: "Towns selected",
      vacant: "Empty homes in them",
      share: "Share of their homes",
    },
    note: "The INE publishes towns of over 1,000 inhabitants only, 3,139 of them; together the towns it leaves out have about a third of their homes empty, and count only in their province's figure. Where a place is comes from the IGN's gazetteer: the population nucleus it marks as capital of the town or of the province. For 26 towns it marks none, and they are left off the map rather than placed by a guess.",
  },

  income: {
    kicker: "Who lives next to the shut homes",
    title: (
      <>
        Where households earn least,{" "}
        <span className="text-primary">three times</span> as many homes stand
        empty.
      </>
    ),
    body: (
      <>
        The <Read format={whole} relation={TOWNS} value={count()} /> towns the
        INE publishes, by the mean net income of their households. In the towns
        where it is under €30,000,{" "}
        <Read format={pct} relation={POOREST} value={share("town")} /> of homes
        are empty; where it is €45,000 or more,{" "}
        <Read format={pct} relation={RICHEST} value={share("town")} />. Pick a
        band to see its towns.
      </>
    ),
    band: (lower) =>
      lower <= 25
        ? "under 30"
        : lower >= 45
          ? "45 and over"
          : `${lower}–${lower + 5}`,
    axis: {
      x: "mean net income per household, € thousand",
      y: "% of homes empty",
    },
    figures: {
      towns: "Towns selected",
      vacant: "Empty homes in them",
      share: "Share of their homes",
    },
    note: "Income is the INE's for 2024 and empty homes the census's for 2021. Across the towns the tie is clear, a correlation of −0.45, but a correlation is not a cause: the data say where the two meet, not why.",
  },

  renting: {
    kicker: "In the cities",
    title: (
      <>
        In València,{" "}
        <Big
          format={whole}
          relation={ONE_CITY("València")}
          value={perHundredRenting}
        />{" "}
        empty homes for every 100 households that rent.
      </>
    ),
    body: (
      <>
        Both figures come from the same census, on the same day: 1 January 2021.
        In the <Read format={whole} relation={TENURE_TOWNS} value={count()} />{" "}
        towns where the INE publishes how households live, there are{" "}
        <Read
          format={whole}
          relation={TENURE_TOWNS}
          value={sum("town.vacant")}
        />{" "}
        empty homes and{" "}
        <Read
          format={whole}
          relation={TENURE_TOWNS}
          value={sum("town.rentedHouseholds")}
        />{" "}
        households that rent. In Sevilla it is{" "}
        <Read
          format={whole}
          relation={ONE_CITY("Sevilla")}
          value={perHundredRenting}
        />{" "}
        per 100; in Barcelona,{" "}
        <Read
          format={whole}
          relation={ONE_CITY("Barcelona")}
          value={perHundredRenting}
        />
        ; in Madrid,{" "}
        <Read
          format={whole}
          relation={ONE_CITY("Madrid")}
          value={perHundredRenting}
        />
        . Below, the cities of over 150,000 homes; pick one.
      </>
    ),
    axis: "empty homes per 100 households that rent",
    figures: {
      vacant: "Empty homes",
      renting: "Households that rent",
      per100: "Empty per 100 renting",
    },
    note: "Households by tenure are published only for provincial capitals and towns of over 50,000 people. An empty home is one with almost no electricity used, not one that is available: not every one could be let tomorrow.",
  },

  rent: {
    kicker: "Where it bites hardest",
    title: "Rent rose 30% or more. One home in ten is still shut.",
    body: (
      <>
        In the <Read format={whole} relation={RENT_ROSE} value={count()} />{" "}
        towns where rent has risen 30% or more since 2015,{" "}
        <Read format={whole} relation={RENT_ROSE} value={sum("town.vacant")} />{" "}
        homes are empty,{" "}
        <Read format={pct} relation={RENT_ROSE} value={share("town")} /> of
        them. In every one of those towns there are more empty homes than
        tourist flats:{" "}
        <Read format={one} relation={RENT_ROSE} value={perTouristFlat} /> for
        each, and in the{" "}
        <Read format={whole} relation={BIG_CITIES} value={count()} /> cities of
        over 150,000 homes,{" "}
        <Read format={one} relation={BIG_CITIES} value={perTouristFlat} />.
        Below, every town of over 10,000 people: drag over the chart to select
        towns, and the figures follow.
      </>
    ),
    axis: { x: "rent in 2024 (2015 = 100)", y: "% of homes empty" },
    figures: {
      towns: "Towns selected",
      vacant: "Empty homes in them",
      share: "Share of their homes",
      occasional: "Used only now and then, apart",
    },
    note: "The tie is weak: across these towns, the more rent rose, the lower the share empty, but only loosely (a correlation of −0.21). Homes used only now and then are counted apart: 251 to 750 kWh a year, which the INE reads as one to three months of use; second homes are likely among them. Empty homes are counted on 1 January 2021 and tourist flats in May 2026.",
  },

  limits: {
    title: "What these data do not say",
    items: [
      "“Empty” is a home with almost no electricity used. The census cannot tell whether it is in ruins, in probate or for sale.",
      <>
        The INE publishes towns of over 1,000 inhabitants only:{" "}
        <Read format={whole} relation={TOWNS} value={count()} /> of them. The
        smaller ones count in their province&apos;s figure.
      </>,
      "There is no rent index for the Basque Country or Navarre, which collect their own taxes.",
      <>
        How many households rent is published for{" "}
        <Read format={whole} relation={TENURE_TOWNS} value={count()} /> towns
        only: the provincial capitals and those of over 50,000 people.
      </>,
      "Empty homes and households are from 2021, income from 2024 and tourist flats from 2026. Every chart gives its date.",
      "A correlation is not a cause: we show where things meet, not why.",
    ],
  },

  opinion: {
    kicker: "What we think · Opinion, signed by Kanzo",
    title: "A home is a right before it is an asset.",
    body: (
      <>
        <p>
          The data on this page say that millions of homes stand empty, more
          than half of them in towns of over 10,000 people, and that even where
          rents rose most, one home in ten stands shut. In every one of those
          towns, empty homes outnumber tourist flats. Public debate looks mostly
          at the tourist flats; the data ask us to look at the empty homes too.
        </p>
        <p>We propose four things.</p>
        <ol className="flex list-decimal flex-col gap-4 ps-5">
          <li>
            <span className={strong}>Know what the empty homes are.</span> A
            public register of empty homes in stretched housing markets, with
            the reason for each: for sale, under works, in probate or simply
            shut. Without it, every policy on empty homes legislates blind.
          </li>
          <li>
            <span className={strong}>
              Make a shut home in a city without homes cost.
            </span>{" "}
            Since{" "}
            <a
              className={link}
              href="https://www.boe.es/buscar/act.php?id=BOE-A-2023-12203"
              rel="noreferrer"
              target="_blank"
            >
              Law 12/2023
            </a>
            , town councils may add up to 50% to the property tax of a home
            empty for over two years, up to 100% after three, and up to 50
            points more for an owner with several empty homes in the town. It
            reaches only owners of four homes or more, and a council may choose
            not to use it. Councils in stretched markets should use it, the
            money should go to public housing, and the threshold should come
            down.
          </li>
          <li>
            <span className={strong}>Bring them back as affordable rent.</span>{" "}
            Public programmes that refurbish empty homes and let them at capped
            rents, with guarantees for the owner, starting with the large
            holders.
          </li>
          <li>
            <span className={strong}>Public, traceable data.</span> Anyone
            should be able to check every figure in the debate, as on this page.
            Housing policy is argued with estimates from interested parties; it
            should be argued with data that can be checked.
          </li>
        </ol>
        <p className="text-sm">— Kanzo</p>
      </>
    ),
  },

  how: {
    kicker: "How we know",
    title: "No source says it alone. The answer comes from joining them.",
    body: (
      <>
        Five official publications, the census, the rent index, the income
        atlas, the count of tourist flats and the IGN&apos;s gazetteer, are
        joined in keasy by each town&apos;s code into one graph. Here it is made
        in keasy: the mapping in the editor, run in the browser, and the graph
        opened to explore. The mapping and the shapes are below, as keasy read
        them.
      </>
    ),
    mapping: "The mapping keasy ran (fossil)",
    shapes: "The shapes it maps onto (ShEx), as the graph carries them",
    recorded: "Recorded by keasy's own end-to-end demos:",
    gave: {
      title: "What keasy and semantics gave this story",
      lead: "A data story is usually a spreadsheet and a chart. This one is a graph, and each of these comes from that.",
      items: [
        <>
          <span className={strong}>One place, one identity.</span> The five
          publications agree on one thing, the INE&apos;s code for each town,
          and not on its name: the census writes &ldquo;Palmas de Gran Canaria
          (Las)&rdquo;, the IGN &ldquo;Las Palmas de Gran Canaria&rdquo;. The
          mapping turns the code into one identifier per place, so every figure
          about a town hangs on the same node.
        </>,
        <>
          <span className={strong}>Meaning written down, not assumed.</span> The
          shapes say what a province and a town carry and of what type, and that
          a rent index, an income or a position may be missing, because the
          sources do not give one everywhere. The mapping is written against
          them: fossil reads the shapes as its types. Where a standard term
          exists it is used, schema.org&apos;s name, containedInPlace, latitude
          and longitude; the rest is the example&apos;s own vocabulary, because
          the INE publishes none.
        </>,
        <>
          <span className={strong}>A graph that explains itself.</span> The
          graph this page downloads carries its shapes and an RML mapping from
          every column to the term it stands for, so whoever takes the files
          knows what <code>vacant</code> means without this page.
        </>,
        <>
          <span className={strong}>Relations you can select.</span> A town is
          linked to its province and has a place, so the map in step 1 is the
          graph itself. Draw around a region and the figures follow, computed in
          your browser over the same files, with no server.
        </>,
        <>
          <span className={strong}>Checkable end to end.</span> The sources are
          pinned by their sha256 in{" "}
          <a
            className={link}
            href="https://github.com/Kanzo-Tech/keasy/tree/main/infra/dev/examples/housing"
            rel="noreferrer"
            target="_blank"
          >
            keasy&apos;s housing example
          </a>
          , and so is what is derived from them.{" "}
          <a
            className={link}
            href="https://github.com/Kanzo-Tech/keasy.github.io/blob/main/data/stories/housing/checks.sql"
            rel="noreferrer"
            target="_blank"
          >
            The checks
          </a>{" "}
          fail when a sentence on this page stops being true of the graph, and
          the video above is recorded by keasy&apos;s own end-to-end tests, not
          edited.
        </>,
      ],
    },
  },
};

export function HousingStoryEn() {
  return <HousingStory copy={copy} locale="en" />;
}
