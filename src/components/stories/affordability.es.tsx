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

// La historia de la asequibilidad en español: la misma que affordability.en.tsx, cifra a cifra.
// Cada cifra de una frase es un `Read` sobre el grafo; lo que una frase dice con palabras («más del
// doble», «16 de 17», «cinco puntos») es una comprobación en data/stories/affordability/checks.sql.

const { pct, one } = formats("es");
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
      label: "MIVAU, valor tasado de la vivienda libre",
      href: "https://datos.gob.es/es/catalogo/e05233601-valor-tasado-de-la-vivienda",
      reference: `trimestral, ${FIRST_YEAR}–2025, €/m²`,
      retrieved: "24 dic. 2026",
    },
    sales: {
      label: "INE, Índice de Precios de Vivienda, tabla 25171",
      href: "https://www.ine.es/jaxiT3/Tabla.htm?t=25171",
      reference: "trimestral, 2015 = 100",
      retrieved: "24 dic. 2026",
    },
    wages: {
      label: "INE, Encuesta Anual de Estructura Salarial, tabla 28191",
      href: "https://www.ine.es/jaxiT3/Tabla.htm?t=28191",
      reference: `${FIRST_YEAR}–${LAST_YEAR}, ganancia bruta anual por trabajador`,
      retrieved: "24 dic. 2026",
    },
    wagesByAge: {
      label: "INE, Encuesta Anual de Estructura Salarial por edad, tabla 28189",
      href: "https://www.ine.es/jaxiT3/Tabla.htm?t=28189",
      reference: `${FIRST_YEAR}–${LAST_YEAR}, salario medio bruto`,
      retrieved: "24 dic. 2026",
    },
    mortgages: {
      label: "INE, Estadística de Hipotecas, tablas 24457 y 24458",
      href: "https://www.ine.es/jaxiT3/Tabla.htm?t=24457",
      reference: "mensual, desde 2009, hipotecas sobre viviendas",
      retrieved: "24 dic. 2026",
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
        años de sueldo por una casa.
      </>
    ),
    body: (
      <>
        Una vivienda de 90 m², al valor que le dan los tasadores, cuesta en{" "}
        {LAST_YEAR} {years(LAST_YEAR)} años de salario bruto mediano: el sueldo
        que la mitad de los trabajadores no alcanza. Sin comer, sin pagar
        alquiler, sin gastar nada. Es la cifra oficial, y dice que comprar
        cuesta lo mismo que en {BASE_YEAR}. Esta página la cruza con lo que se
        paga de verdad en las compraventas, con el tipo de interés de las
        hipotecas y con lo que cobra quien tiene 27 años. La respuesta cambia.
      </>
    ),
    figures: {
      price: `Una casa de 90 m², tasada, ${LAST_YEAR}`,
      wage: `Salario bruto mediano, ${LAST_YEAR}`,
    },
    note: "El salario es la ganancia bruta anual por trabajador de la Encuesta de Estructura Salarial del INE, con el tiempo parcial incluido y sin agricultura ni empleo de hogar. Usamos la mediana y no la media, que la suben los sueldos más altos. Los 90 m² son una convención, la de un piso familiar.",
  },

  official: {
    kicker: "La cifra oficial",
    title: "Más barata que en 2008, igual que en 2013.",
    body: (
      <>
        Con el valor tasado, una casa costaba {years(FIRST_YEAR)} años de sueldo
        en {FIRST_YEAR}, en lo alto de la burbuja, y {years(BASE_YEAR)} en{" "}
        {BASE_YEAR}. En {LAST_YEAR}, {years(LAST_YEAR)}. Si esta fuera la única
        cifra, la vivienda no sería un problema mayor que en {BASE_YEAR}.
        Arrastra sobre el gráfico para elegir años.
      </>
    ),
    axis: "años de sueldo bruto mediano",
    figures: { years: "Años de sueldo, en los años elegidos" },
    note: "Cada punto es el valor tasado medio del año (la media de sus cuatro trimestres) por 90 m², entre el salario bruto anual mediano de ese año. El salario de 2025 aún no está publicado, y no lo estimamos.",
  },

  thermometers: {
    kicker: "Dos termómetros",
    title: "El precio de venta sube más del doble que el sueldo.",
    body: (
      <>
        Desde {BASE_YEAR}, cuando tocó fondo, el precio de las compraventas
        reales sube un {spainRise("salesIndex", BASE_YEAR, LAST_YEAR)}. El
        tasado, un {spainRise("appraisedPerM2", BASE_YEAR, LAST_YEAR)}, y el
        sueldo mediano, un {spainRise("wageMedian", BASE_YEAR, LAST_YEAR)}. En
        2025 las ventas suben otro {spainRise("salesIndex", LAST_YEAR, 2025)}, y
        ya están un {spainRise("salesIndex", FIRST_YEAR, 2025)} por encima de{" "}
        {FIRST_YEAR}. El titular depende de qué termómetro se lea.
      </>
    ),
    why: {
      title: "Por qué el tasado y el de venta cuentan cosas distintas",
      items: [
        <>
          <span className={strong}>El tasado es una opinión prudente.</span> Lo
          fija un tasador para que el banco sepa cuánto prestar, y la norma de
          las tasaciones, la{" "}
          <a
            className={link}
            href="https://www.boe.es/buscar/act.php?id=BOE-A-2003-7473"
            rel="noreferrer"
            target="_blank"
          >
            Orden ECO/805/2003
          </a>
          , le pide prudencia y comparar con ventas ya cerradas. Cuando los
          precios suben deprisa, va por detrás.
        </>,
        <>
          <span className={strong}>El de venta es lo que se paga.</span> El
          Índice de Precios de Vivienda del INE sale de las compraventas que se
          firman ante notario, comparando viviendas parecidas de un trimestre a
          otro. Recoge también las que se compran sin hipoteca, que nadie tasa.
        </>,
        <>
          <span className={strong}>Uno da euros y el otro no.</span> El índice
          dice cuánto se movió el precio, no cuánto vale una casa. Por eso los
          años de sueldo del paso 1 salen del tasado, el único en euros, y aquí
          las tres series se ponen a 100 en {BASE_YEAR} para compararlas. Si el
          tasado hubiera seguido a las ventas, los años de sueldo del paso 1
          habrían subido desde {BASE_YEAR} en lugar de quedarse quietos.
        </>,
      ],
    },
    series: {
      sales: "Precio de venta (INE, IPV)",
      appraised: "Precio tasado (MIVAU)",
      wage: "Salario bruto mediano (INE, EES)",
    },
    axis: `índice, ${BASE_YEAR} = 100`,
    note: "Cada línea es la media anual de su serie, puesta a 100 en 2013. El sueldo termina en 2024, el último año publicado; los precios, en 2025.",
  },

  where: {
    kicker: "Dónde",
    title: (
      <>
        En Baleares,{" "}
        <Big
          format={one}
          relation={ONE_REGION("04", [LAST_YEAR])}
          value={yearsOfPay("ry")}
        />{" "}
        años de sueldo. En Extremadura, {region("11")}.
      </>
    ),
    body: (
      <>
        La media de España esconde dos países. En la Comunidad de Madrid una
        casa cuesta {region("13")} años de sueldo, y en Canarias {region("05")}.
        En Castilla-La Mancha, {region("08")}. Con el mismo valor tasado del
        paso 1, desde {BASE_YEAR} solo Baleares, Madrid y Canarias suman cerca
        de un año o más, y once comunidades han bajado. Elige una comunidad en
        las barras o en el grafo y las cifras pasan a ser suyas.
      </>
    ),
    axis: `años de sueldo bruto mediano, ${LAST_YEAR}`,
    figures: {
      years: "Años de sueldo en lo elegido",
      price: "Una casa de 90 m², media de lo elegido",
    },
    note: "Precio y sueldo son los de cada comunidad: no se mezcla un precio provincial con un sueldo autonómico. Ceuta y Melilla tienen precio pero no salen en la encuesta de salarios, y quedan fuera de las barras. El grafo de abajo es el que lee la página: cada comunidad, enlazada a sus años, y cada año, al de España.",
  },

  rise: {
    kicker: "La casa o el sueldo",
    title: "En 16 de las 17 comunidades, la casa sube más que el sueldo.",
    body: (
      <>
        Cada punto es una comunidad: a la derecha, cuánto ha subido el precio de
        venta desde {BASE_YEAR}; arriba, cuánto el sueldo mediano. Por debajo de
        la diagonal, la casa sube más. En Madrid el precio sube un{" "}
        {regionRise("13", "salesIndex")} y el sueldo un{" "}
        {regionRise("13", "wageMedian")}; en Baleares, un{" "}
        {regionRise("04", "salesIndex")} frente a un{" "}
        {regionRise("04", "wageMedian")}. Solo en Extremadura sube más el
        sueldo: {regionRise("11", "wageMedian")} frente a{" "}
        {regionRise("11", "salesIndex")}.
      </>
    ),
    axis: {
      x: `subida del precio de venta, ${BASE_YEAR}–${LAST_YEAR}, %`,
      y: "subida del sueldo mediano, %",
    },
    note: "Las dos subidas son de cada comunidad: el índice de precios de vivienda y el salario mediano de su encuesta, de 2013 a 2024.",
  },

  payment: {
    kicker: "La cuota",
    title: "Los mismos años de sueldo, cinco puntos más de cuota.",
    body: (
      <>
        Casi nadie compra al contado. Con una hipoteca del 80 % al tipo y plazo
        medios de cada año, la cuota de esa casa se llevaba el{" "}
        <Read format={pct} relation={ONE_YEAR(2009)} value={effort("year")} />{" "}
        del sueldo mediano en 2009, el{" "}
        <Read format={pct} relation={ONE_YEAR(2021)} value={effort("year")} />{" "}
        en 2021 y el{" "}
        <Read
          format={pct}
          relation={ONE_YEAR(LAST_YEAR)}
          value={effort("year")}
        />{" "}
        en {LAST_YEAR}. Entre 2021 y {LAST_YEAR} los años de sueldo apenas se
        mueven; lo que cambia es el tipo de interés medio, del{" "}
        <Read
          format={pct}
          relation={ONE_YEAR(2021)}
          value={sum("year.mortgageRate")}
        />{" "}
        al{" "}
        <Read
          format={pct}
          relation={ONE_YEAR(LAST_YEAR)}
          value={sum("year.mortgageRate")}
        />
        .
      </>
    ),
    axis: "% del sueldo bruto mediano",
    figures: { effort: "Cuota sobre el sueldo, en los años elegidos" },
    note: "La cuota es la de un préstamo del 80 % del valor tasado, al tipo de interés y plazo medios de las hipotecas sobre viviendas constituidas cada año (INE), con cuotas mensuales iguales. Es una convención para comparar años, no la hipoteca de nadie. La estadística de hipotecas empieza en 2009.",
  },

  young: {
    kicker: "Con 27 años",
    title:
      "Para quien tiene 25 a 29 años, la entrada son más de dos años de sueldo.",
    body: (
      <>
        El banco presta el 80 %. El otro 20 %, más unos impuestos y gastos de
        alrededor del 10 %, hay que tenerlo ahorrado: con el sueldo mediano, son{" "}
        <Read
          format={one}
          relation={ONE_YEAR(LAST_YEAR)}
          value={entry("year")}
        />{" "}
        años de sueldo íntegro. Con el salario medio de 25 a 29 años, la cuota
        se lleva el{" "}
        <Read
          format={pct}
          relation={ONE_YEAR(LAST_YEAR)}
          value={effort("year", "wage25to29")}
        />{" "}
        del sueldo, frente al{" "}
        <Read
          format={pct}
          relation={ONE_YEAR(LAST_YEAR)}
          value={effort("year")}
        />{" "}
        del mediano.
      </>
    ),
    series: {
      young: "Con el salario medio de 25 a 29 años",
      median: "Con el salario mediano de todos",
    },
    axis: "% del sueldo bruto",
    figures: {
      effort: `Cuota sobre el sueldo de 25 a 29 años, ${LAST_YEAR}`,
      entry: `Entrada, en años de ese sueldo, ${LAST_YEAR}`,
    },
    note: "Para la edad, el INE publica la media y no la mediana, y solo para toda España. El 10 % de impuestos y gastos es una aproximación: el impuesto de transmisiones va del 6 % al 11 % según la comunidad.",
  },

  limits: {
    title: "Lo que estos datos no dicen",
    items: [
      "El valor tasado no es lo que se paga. El precio de venta del INE sí lo es, pero solo como índice, sin euros.",
      "El salario es por trabajador, no por hogar: una pareja que cobra dos sueldos tarda la mitad.",
      "Los 90 m², la hipoteca del 80 % y el 10 % de gastos son convenciones para comparar años y comunidades, no el caso de nadie.",
      `El último salario publicado es de ${LAST_YEAR}. Para 2025 hay precio y no sueldo, y no se divide por un sueldo estimado.`,
      "Todo va por comunidad: dentro de una comunidad, una capital y un pueblo cuentan historias distintas.",
      "Una media anual alisa los trimestres: el pico de un trimestre no se ve.",
    ],
  },

  opinion: {
    kicker: "Lo que pensamos · Opinión, firmada por Kanzo",
    title: "Una casa no puede costar una década de sueldo.",
    body: (
      <>
        <p>
          Los datos de esta página dicen que la cifra oficial se queda corta: el
          precio que se paga sube más del doble que el sueldo desde 2013, en 16
          de 17 comunidades la casa gana al salario, y en Baleares y Madrid una
          vivienda media ya cuesta más de diez años de sueldo íntegro. Quien
          empieza cobra menos que la mediana y necesita años solo para la
          entrada.
        </p>
        <p>Proponemos tres cosas.</p>
        <ol className="flex list-decimal flex-col gap-4 ps-5">
          <li>
            <span className={strong}>Medir con lo que se paga.</span> Los
            precios de las compraventas existen, escritura a escritura, en
            notarías y registros. Deberían publicarse en euros, por municipio,
            como datos abiertos, y no solo como índice.
          </li>
          <li>
            <span className={strong}>
              Fijarse un objetivo que se pueda comprobar.
            </span>{" "}
            Los años de sueldo que cuesta una casa, por comunidad, como
            indicador público de la política de vivienda, con la meta de
            bajarlos y no solo de construir más.
          </li>
          <li>
            <span className={strong}>
              Vivienda pública donde el indicador se dispara.
            </span>{" "}
            Donde una casa cuesta más de ocho años de sueldo, la respuesta no
            puede ser solo una hipoteca más larga: hace falta alquiler público y
            asequible.
          </li>
        </ol>
        <p className="text-sm">— Kanzo</p>
      </>
    ),
  },

  how: {
    kicker: "Cómo lo sabemos",
    title: "Ninguna fuente lo dice sola. La respuesta sale al cruzarlas.",
    body: (
      <>
        Seis tablas oficiales del Ministerio de Vivienda y del INE, cada una
        fijada por su sha256, se unen por el código de cada comunidad y por el
        año en un solo grafo, con el mismo programa de fossil que ejecuta keasy.
        Las comprobaciones de{" "}
        <a
          className={link}
          href="https://github.com/Kanzo-Tech/keasy.github.io/blob/main/data/stories/affordability/checks.sql"
          rel="noreferrer"
          target="_blank"
        >
          checks.sql
        </a>{" "}
        fallan cuando una frase de esta página deja de ser cierta en el grafo.
        El mapping y las formas están debajo.
      </>
    ),
    mapping: "El mapping que escribió el grafo (fossil)",
    shapes:
      "Las formas sobre las que mapea (ShEx), tal como las lleva el grafo",
  },
};

export function AffordabilityStoryEs() {
  return <AffordabilityStory copy={copy} locale="es" />;
}
