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

// The housing story in Spanish: the same story as housing.en.tsx, figure for figure. Every figure in
// a sentence is a `Read` over the graph; what a sentence says in words ("más de la mitad", "tres
// veces", "en todos") is a check in data/stories/housing/checks.sql.

const { pct, whole, one } = formats("es");
const link = "underline underline-offset-2 hover:text-foreground";
const strong = "text-foreground font-medium";

const copy: HousingCopy = {
  sources: {
    census: {
      label: "INE, Censo 2021, tabla 59531",
      href: "https://www.ine.es/jaxi/Tabla.htm?tpx=59531&L=0",
      reference: "1 de enero de 2021",
      retrieved: "21 dic. 2026",
    },
    tenure: {
      label: "INE, Censo 2021, hogares por régimen de tenencia, tabla 59529",
      href: "https://www.ine.es/jaxi/Tabla.htm?tpx=59529&L=0",
      reference: "1 de enero de 2021",
      retrieved: "23 dic. 2026",
    },
    income: {
      label: "INE, Atlas de Distribución de Renta de los Hogares",
      href: "https://www.ine.es/dyngs/INEbase/es/operacion.htm?c=Estadistica_C&cid=1254736177088&menu=ultiDatos&idp=1254735976608",
      reference: "2024, renta neta media por hogar",
      retrieved: "23 dic. 2026",
    },
    rent: {
      label: "INE, Índice de Precios de Vivienda en Alquiler, tabla 59060",
      href: "https://www.ine.es/jaxiT3/Tabla.htm?t=59060",
      reference: "2024, 2015 = 100",
      retrieved: "21 dic. 2026",
    },
    tourist: {
      label: "INE, Viviendas turísticas en España (experimental), tabla 39363",
      href: "https://www.ine.es/jaxiT3/Tabla.htm?t=39363",
      reference: "mayo de 2026",
      retrieved: "21 dic. 2026",
    },
    places: {
      label:
        "IGN, Nomenclátor Geográfico de Municipios y Entidades de Población, núcleos de población",
      href: "https://api-features.ign.es/collections/nuc",
      reference: "capitales de municipio y de provincia",
      retrieved: "23 dic. 2026",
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
        casas vacías. Y tú sin piso.
      </>
    ),
    body: (
      <>
        Si España tiene millones de viviendas vacías, ¿por qué cuesta tanto
        encontrar casa? No es una pregunta retórica. La respondemos con los
        datos del INE y del IGN, unidos en un solo grafo, y cada cifra de esta
        página se puede comprobar. El censo no pregunta si una vivienda está
        vacía: lee el contador de la luz. Una vivienda sin contrato, o que en un
        año gastó menos de lo que una vivienda media de su municipio gasta en
        quince días, cuenta como vacía.
      </>
    ),
    figures: {
      share: "Del total de viviendas",
      occasional: "De uso esporádico, aparte",
    },
    note: "La primera nota del INE, en junio de 2023, contó 3.837.328 viviendas vacías; la tabla tal como el INE la publica hoy da la cifra de arriba, y esta página lee la tabla.",
  },

  myth: {
    kicker: "El mito",
    quote: "«Están en pueblos donde no vive nadie.»",
    title:
      "No. Más de la mitad están en municipios de más de 10.000 habitantes.",
    body: (
      <>
        <Read format={whole} relation={RENT_TOWNS} value={sum("town.vacant")} />{" "}
        de las{" "}
        <Read
          format={whole}
          relation={PROVINCES}
          value={sum("province.vacant")}
        />{" "}
        viviendas vacías están en los{" "}
        <Read format={whole} relation={RENT_TOWNS} value={count()} /> municipios
        de más de 10.000 habitantes donde el INE mide el alquiler. En
        proporción, Lugo y Ourense van en cabeza: en Ourense está vacía el{" "}
        <Read
          format={pct}
          relation={ONE_PROVINCE("Ourense")}
          value={share("province")}
        />{" "}
        de las viviendas. En número, Barcelona es la provincia con más:{" "}
        <Read
          format={whole}
          relation={ONE_PROVINCE("Barcelona")}
          value={sum("province.vacant")}
        />
        . Madrid, la tercera. Este es el grafo del que se lee la historia: cada
        municipio es un nodo en el punto que le da el IGN, enlazado a su
        provincia, y crece con sus viviendas vacías. Rodea una zona, o pulsa un
        nodo, y las cifras se recalculan.
      </>
    ),
    figures: {
      towns: "Municipios elegidos",
      vacant: "Viviendas vacías en ellos",
      share: "Sobre sus viviendas",
    },
    note: "El INE solo publica los municipios de más de 1.000 habitantes, 3.139; los que deja fuera tienen, juntos, alrededor de un tercio de sus viviendas vacías, y solo cuentan en la cifra de su provincia. Dónde está cada lugar sale del nomenclátor del IGN: el núcleo de población que marca como capital del municipio o de la provincia. En 26 municipios no marca ninguno, y se quedan fuera del mapa en lugar de colocarlos a ojo.",
  },

  income: {
    kicker: "Quién vive al lado de las casas cerradas",
    title: (
      <>
        Donde menos se gana,{" "}
        <span className="text-primary">tres veces más</span> casas vacías.
      </>
    ),
    body: (
      <>
        Los <Read format={whole} relation={TOWNS} value={count()} /> municipios
        que publica el INE, según la renta neta media de sus hogares. Donde no
        llega a 30.000 €, está vacía el{" "}
        <Read format={pct} relation={POOREST} value={share("town")} /> de las
        viviendas; donde pasa de 45.000 €, el{" "}
        <Read format={pct} relation={RICHEST} value={share("town")} />. Elige un
        tramo para ver sus municipios.
      </>
    ),
    band: (lower) =>
      lower <= 25
        ? "menos de 30"
        : lower >= 45
          ? "45 o más"
          : `${lower}–${lower + 5}`,
    axis: {
      x: "renta neta media por hogar, miles de €",
      y: "% de viviendas vacías",
    },
    figures: {
      towns: "Municipios elegidos",
      vacant: "Viviendas vacías en ellos",
      share: "Sobre sus viviendas",
    },
    note: "La renta es la del INE para 2024 y las viviendas vacías, las del censo de 2021. Entre municipios la relación es clara, una correlación de −0,45, pero una correlación no es una causa: los datos dicen dónde coinciden las dos cosas, no por qué.",
  },

  renting: {
    kicker: "En las ciudades",
    title: (
      <>
        En València hay{" "}
        <Big
          format={whole}
          relation={ONE_CITY("València")}
          value={perHundredRenting}
        />{" "}
        casas vacías por cada 100 hogares que pagan alquiler.
      </>
    ),
    body: (
      <>
        Las dos cifras salen del mismo censo, el mismo día: el 1 de enero de
        2021. En los{" "}
        <Read format={whole} relation={TENURE_TOWNS} value={count()} />{" "}
        municipios donde el INE publica cómo viven los hogares hay{" "}
        <Read
          format={whole}
          relation={TENURE_TOWNS}
          value={sum("town.vacant")}
        />{" "}
        viviendas vacías y{" "}
        <Read
          format={whole}
          relation={TENURE_TOWNS}
          value={sum("town.rentedHouseholds")}
        />{" "}
        hogares de alquiler. En Sevilla son{" "}
        <Read
          format={whole}
          relation={ONE_CITY("Sevilla")}
          value={perHundredRenting}
        />{" "}
        por cada 100; en Barcelona,{" "}
        <Read
          format={whole}
          relation={ONE_CITY("Barcelona")}
          value={perHundredRenting}
        />
        ; en Madrid,{" "}
        <Read
          format={whole}
          relation={ONE_CITY("Madrid")}
          value={perHundredRenting}
        />
        . Abajo, las ciudades de más de 150.000 viviendas; elige una.
      </>
    ),
    axis: "viviendas vacías por cada 100 hogares de alquiler",
    figures: {
      vacant: "Viviendas vacías",
      renting: "Hogares de alquiler",
      per100: "Vacías por cada 100 de alquiler",
    },
    note: "Los hogares por régimen de tenencia solo se publican para las capitales de provincia y los municipios de más de 50.000 habitantes. Una vivienda vacía es una sin apenas consumo eléctrico, no una disponible: no todas se podrían alquilar mañana.",
  },

  rent: {
    kicker: "Donde más aprieta",
    title: "El alquiler subió un 30 % o más. Una de cada diez sigue cerrada.",
    body: (
      <>
        En los <Read format={whole} relation={RENT_ROSE} value={count()} />{" "}
        municipios donde el alquiler ha subido un 30 % o más desde 2015 hay{" "}
        <Read format={whole} relation={RENT_ROSE} value={sum("town.vacant")} />{" "}
        viviendas vacías, el{" "}
        <Read format={pct} relation={RENT_ROSE} value={share("town")} />. En
        todos ellos hay más casas vacías que pisos turísticos:{" "}
        <Read format={one} relation={RENT_ROSE} value={perTouristFlat} /> por
        cada uno, y en las{" "}
        <Read format={whole} relation={BIG_CITIES} value={count()} /> ciudades
        de más de 150.000 viviendas,{" "}
        <Read format={one} relation={BIG_CITIES} value={perTouristFlat} />.
        Abajo, todos los municipios de más de 10.000 habitantes: arrastra sobre
        el gráfico para elegir municipios y las cifras se recalculan.
      </>
    ),
    axis: { x: "alquiler en 2024 (2015 = 100)", y: "% de viviendas vacías" },
    figures: {
      towns: "Municipios elegidos",
      vacant: "Viviendas vacías en ellos",
      share: "Sobre sus viviendas",
      occasional: "De uso esporádico, aparte",
    },
    note: "La relación es débil: entre estos municipios, cuanto más subió el alquiler, menor la proporción de vacías, pero solo un poco (una correlación de −0,21). Las viviendas de uso esporádico se cuentan aparte: de 251 a 750 kWh al año, que el INE lee como uno a tres meses de uso; es probable que entre ellas haya segundas residencias. Las vacías se cuentan el 1 de enero de 2021 y los pisos turísticos en mayo de 2026.",
  },

  limits: {
    title: "Lo que estos datos no dicen",
    items: [
      "«Vacía» es una vivienda sin apenas consumo eléctrico. El censo no sabe si está en ruinas, en herencia o en venta.",
      <>
        El INE solo publica los municipios de más de 1.000 habitantes:{" "}
        <Read format={whole} relation={TOWNS} value={count()} />. Los más
        pequeños se quedan en la cifra de su provincia.
      </>,
      "No hay índice de alquiler en el País Vasco ni en Navarra, que tienen su propia hacienda.",
      <>
        Cuántos hogares viven de alquiler solo se publica para{" "}
        <Read format={whole} relation={TENURE_TOWNS} value={count()} />{" "}
        municipios: las capitales de provincia y los de más de 50.000
        habitantes.
      </>,
      "Las vacías y los hogares son de 2021, la renta de 2024 y los pisos turísticos de 2026. Cada gráfico dice su fecha.",
      "Una correlación no es una causa: mostramos dónde coinciden las cosas, no por qué.",
    ],
  },

  opinion: {
    kicker: "Lo que pensamos · Opinión, firmada por Kanzo",
    title: "La vivienda es un derecho antes que un activo.",
    body: (
      <>
        <p>
          Los datos de esta página dicen que hay millones de viviendas vacías,
          más de la mitad en municipios de más de 10.000 habitantes, y que
          incluso donde más subió el alquiler, una de cada diez sigue cerrada.
          En todos esos municipios hay más casas vacías que pisos turísticos. El
          debate público mira sobre todo a los pisos turísticos; los datos piden
          mirar también a las viviendas vacías.
        </p>
        <p>Proponemos cuatro cosas.</p>
        <ol className="flex list-decimal flex-col gap-4 ps-5">
          <li>
            <span className={strong}>Saber qué son las viviendas vacías.</span>{" "}
            Un registro público de viviendas vacías en las zonas tensionadas,
            con el motivo de cada una: en venta, en obras, en herencia o
            simplemente cerrada. Sin él, cualquier política sobre vivienda vacía
            legisla a ciegas.
          </li>
          <li>
            <span className={strong}>
              Que cerrar una casa en una ciudad sin casas cueste.
            </span>{" "}
            Desde la{" "}
            <a
              className={link}
              href="https://www.boe.es/buscar/act.php?id=BOE-A-2023-12203"
              rel="noreferrer"
              target="_blank"
            >
              Ley 12/2023
            </a>
            , los ayuntamientos pueden recargar hasta un 50 % el IBI de una
            vivienda vacía más de dos años, hasta un 100 % pasados tres, y hasta
            50 puntos más a quien tenga varias vacías en el municipio. Solo
            alcanza a quien tiene cuatro viviendas o más, y el ayuntamiento
            puede no aplicarlo. Los ayuntamientos de las zonas tensionadas
            deberían aplicarlo, el dinero debería ir a vivienda pública y el
            umbral debería bajar.
          </li>
          <li>
            <span className={strong}>Devolverlas como alquiler asequible.</span>{" "}
            Programas públicos que rehabiliten viviendas vacías y las alquilen a
            precio limitado, con garantías para quien la cede, empezando por los
            grandes tenedores.
          </li>
          <li>
            <span className={strong}>Datos públicos y trazables.</span>{" "}
            Cualquiera debería poder comprobar cada cifra del debate, como en
            esta página. La política de vivienda se discute con estimaciones de
            partes interesadas; debería discutirse con datos que se puedan
            comprobar.
          </li>
        </ol>
        <p className="text-sm">— Kanzo</p>
      </>
    ),
  },

  how: {
    kicker: "Cómo lo sabemos",
    title: "Ninguna fuente lo dice sola. La respuesta sale al unirlas.",
    body: (
      <>
        Cinco publicaciones oficiales, el censo, el índice del alquiler, el
        atlas de renta, el recuento de pisos turísticos y el nomenclátor del
        IGN, se unen en keasy por el código de cada municipio en un solo grafo.
        Aquí se construye en keasy: el mapping en el editor, ejecutado en el
        navegador, y el grafo abierto para explorarlo. El mapping y las formas
        están debajo, tal como los leyó keasy.
      </>
    ),
    mapping: "El mapping que ejecutó keasy (fossil)",
    shapes:
      "Las formas sobre las que mapea (ShEx), tal como las lleva el grafo",
    recorded: "Grabado por las propias demos de extremo a extremo de keasy:",
    gave: {
      title: "Lo que keasy y la semántica le dieron a esta historia",
      lead: "Una historia de datos suele ser una hoja de cálculo y un gráfico. Esta es un grafo, y todo esto sale de ahí.",
      items: [
        <>
          <span className={strong}>Un lugar, una identidad.</span> Las cinco
          publicaciones coinciden en una cosa, el código del INE de cada
          municipio, y no en su nombre: el censo escribe «Palmas de Gran Canaria
          (Las)», el IGN «Las Palmas de Gran Canaria». El mapping convierte el
          código en un identificador por lugar, así que cada cifra de un
          municipio cuelga del mismo nodo.
        </>,
        <>
          <span className={strong}>El significado, escrito y no supuesto.</span>{" "}
          Las formas dicen qué lleva una provincia y un municipio y de qué tipo,
          y que un índice de alquiler, una renta o una posición pueden faltar,
          porque las fuentes no los dan en todas partes. El mapping se escribe
          contra ellas: fossil lee las formas como sus tipos. Donde hay un
          término estándar se usa, name, containedInPlace, latitude y longitude
          de schema.org; el resto es vocabulario propio del ejemplo, porque el
          INE no publica ninguno.
        </>,
        <>
          <span className={strong}>Un grafo que se explica solo.</span> El grafo
          que descarga esta página lleva sus formas y un mapping RML de cada
          columna al término que representa, así que quien se lleve los ficheros
          sabe qué significa <code>vacant</code> sin esta página.
        </>,
        <>
          <span className={strong}>Relaciones que se pueden seleccionar.</span>{" "}
          Un municipio está enlazado a su provincia y tiene un lugar, así que el
          mapa del paso 1 es el propio grafo. Rodea una zona y las cifras se
          recalculan, en tu navegador, sobre los mismos ficheros, sin servidor.
        </>,
        <>
          <span className={strong}>Comprobable de punta a punta.</span> Las
          fuentes están fijadas por su sha256 en{" "}
          <a
            className={link}
            href="https://github.com/Kanzo-Tech/keasy/tree/main/infra/dev/examples/housing"
            rel="noreferrer"
            target="_blank"
          >
            el ejemplo de vivienda de keasy
          </a>
          , y también lo que se deriva de ellas.{" "}
          <a
            className={link}
            href="https://github.com/Kanzo-Tech/keasy.github.io/blob/main/data/stories/housing/checks.sql"
            rel="noreferrer"
            target="_blank"
          >
            Las comprobaciones
          </a>{" "}
          fallan cuando una frase de esta página deja de ser cierta en el grafo,
          y el vídeo de arriba lo graban los propios tests de extremo a extremo
          de keasy, sin editar.
        </>,
      ],
    },
  },
};

export function HousingStoryEs() {
  return <HousingStory copy={copy} locale="es" />;
}
