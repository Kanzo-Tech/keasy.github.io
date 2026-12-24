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

// La historia de la asequibilidad en español: la misma que affordability.en.tsx, cifra a cifra.
// Cada cifra de una frase es un `Read` sobre el grafo; lo que una frase dice con palabras («más del
// triple», «las 17», «siete puntos») es una comprobación en data/stories/affordability/checks.sql.

const { pct, one } = formats("es");
const link = "underline underline-offset-2 hover:text-foreground";
const strong = "text-foreground font-medium";
const plus = (n: number) => `+${pct(n)}`;
/** El año en curso, tal como está publicado: sus dos primeros trimestres. */
const NOW = `enero–junio de ${LAST_YEAR}`;
const NOW_SHORT = `ene.–jun. ${LAST_YEAR}`;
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
      label: "MIVAU, valor tasado de la vivienda libre",
      href: "https://datos.gob.es/es/catalogo/e05233601-valor-tasado-de-la-vivienda",
      reference: `trimestral, 1995–${LAST_YEAR} T2, €/m²`,
      retrieved: "24 dic. 2026",
    },
    sales: {
      label: "INE, Índice de Precios de Vivienda, tabla 25171",
      href: "https://www.ine.es/jaxiT3/Tabla.htm?t=25171",
      reference: `trimestral, 2007–${SALES_YEAR}, 2015 = 100`,
      retrieved: "24 dic. 2026",
    },
    salary: {
      label: "INE, Encuesta Trimestral de Coste Laboral, tabla 59392",
      href: "https://www.ine.es/jaxiT3/Tabla.htm?t=59392",
      reference: `trimestral, ${FIRST_YEAR}–${LAST_YEAR} T3, coste salarial por trabajador y mes`,
      retrieved: "24 dic. 2026",
    },
    bank: {
      label: "Banco de España, indicadores del mercado de la vivienda (si_1_5)",
      href: "https://www.bde.es/webbe/es/estadisticas/compartido/datos/csv/si_1_5.csv",
      reference: `trimestral, ${BANK_YEAR}–${LAST_YEAR} T2, hogar mediano`,
      retrieved: "24 dic. 2026",
    },
    wages: {
      label: "INE, Encuesta Anual de Estructura Salarial, tabla 28191",
      href: "https://www.ine.es/jaxiT3/Tabla.htm?t=28191",
      reference: `2008–${SURVEY_YEAR}, ganancia bruta anual por trabajador`,
      retrieved: "24 dic. 2026",
    },
    wagesByAge: {
      label: "INE, Encuesta Anual de Estructura Salarial por edad, tabla 28189",
      href: "https://www.ine.es/jaxiT3/Tabla.htm?t=28189",
      reference: `2008–${SURVEY_YEAR}, salario medio bruto`,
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
        {NOW} {years(LAST_YEAR)} años del sueldo bruto medio de un trabajador.
        Sin comer, sin pagar alquiler, sin gastar nada. En {FIRST_YEAR} eran{" "}
        {years(FIRST_YEAR)}; en lo alto de la burbuja, en {PEAK_YEAR},{" "}
        {years(PEAK_YEAR)}. Hoy es lo más alto desde 2010. Esta página cruza ese
        precio con lo que se paga de verdad en las compraventas, con cuarenta
        años de datos del Banco de España, con cada comunidad, con el tipo de
        interés de las hipotecas y con lo que cobra quien tiene 27 años.
      </>
    ),
    figures: {
      price: `Una casa de 90 m², tasada, ${NOW_SHORT}`,
      wage: `Sueldo bruto medio por trabajador, ${NOW_SHORT}, al año`,
    },
    note: `El sueldo es el coste salarial por trabajador y mes de la Encuesta Trimestral de Coste Laboral del INE, por doce: el salario bruto, con las pagas extra, de la industria, la construcción y los servicios. Es la única encuesta de salarios que llega desde ${FIRST_YEAR} hasta este año. Es una media: la mediana, que solo da la Encuesta de Estructura Salarial y solo hasta ${SURVEY_YEAR}, queda más abajo. ${LAST_YEAR} son sus dos primeros trimestres, los que están publicados; medio año de sueldo sale un 1 % por debajo del año entero, porque una de las dos pagas extra llega en diciembre. Los 90 m² son una convención, la de un piso familiar.`,
  },

  official: {
    kicker: "Cuarenta años",
    title: (
      <>
        En {BANK_YEAR}, {bankYears(BANK_YEAR)} años de renta. Hoy,{" "}
        {bankYears(LAST_YEAR)}.
      </>
    ),
    body: (
      <>
        El Banco de España calcula desde {BANK_YEAR} cuántos años de renta del
        hogar mediano cuesta una vivienda: {bankYears(BANK_YEAR)} en {BANK_YEAR}
        , {bankYears(1991)} en 1991, {bankYears(PEAK_YEAR)} en {PEAK_YEAR} y{" "}
        {bankYears(LAST_YEAR)} en {NOW}. Nuestra cuenta, con el sueldo de un
        trabajador en vez de la renta de un hogar, empieza en {FIRST_YEAR} y
        dibuja lo mismo: {years(FIRST_YEAR)} años, {years(PEAK_YEAR)} en la
        burbuja, {years(2015)} en 2015 y {years(LAST_YEAR)} ahora. Dos burbujas
        y una tercera subida. Arrastra sobre el gráfico para elegir años.
      </>
    ),
    series: {
      ours: "Años de sueldo por trabajador (INE y MIVAU)",
      bank: "Años de renta del hogar mediano (Banco de España)",
    },
    axis: "años",
    figures: { years: "Años de sueldo, en los años elegidos" },
    note: `Nuestra línea es el valor tasado medio de cada año (la media de sus trimestres) por 90 m², entre el sueldo bruto medio de ese año. La del Banco de España es su propio indicador: una vivienda libre de 93,75 m² entre la renta bruta estimada del hogar mediano. Miden cosas distintas (otra superficie, la renta de un hogar en vez del sueldo de un trabajador), así que la altura de una línea no se compara con la de la otra; sus tramos sí, y las dos marcan los mismos tramos: suben hasta 2007, bajan hasta 2013 y vuelven a subir desde 2021. Antes de ${BANK_YEAR} no hay una serie oficial comparable.`,
  },

  thermometers: {
    kicker: "Dos termómetros",
    title: "Desde 2013, el precio de venta sube más del triple que el sueldo.",
    body: (
      <>
        Desde {BASE_YEAR}, cuando tocó fondo, hasta {SALES_YEAR}, el último año
        con el índice entero, el precio de las compraventas reales sube un{" "}
        {spainRise("salesIndex", BASE_YEAR, SALES_YEAR)}. El tasado, un{" "}
        {spainRise("appraisedPerM2", BASE_YEAR, SALES_YEAR)}, y el sueldo, un{" "}
        {spainRise("salary", BASE_YEAR, SALES_YEAR)}. En {SALES_YEAR} las ventas
        ya están un {spainRise("salesIndex", PEAK_YEAR, SALES_YEAR)} por encima
        de {PEAK_YEAR}. Los años de sueldo del paso 1 salen del tasado, que va
        por detrás: con el precio de venta, serían más.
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
          años de sueldo salen del tasado, el único en euros, y aquí las tres
          series se ponen a 100 en {BASE_YEAR} para compararlas. Si el tasado
          hubiera seguido a las ventas, los años de sueldo de hoy pasarían de
          los de la burbuja.
        </>,
      ],
    },
    series: {
      sales: "Precio de venta (INE, IPV)",
      appraised: "Precio tasado (MIVAU)",
      wage: "Sueldo bruto medio (INE, ETCL)",
    },
    axis: `índice, ${BASE_YEAR} = 100`,
    note: `Cada línea es la media anual de su serie, puesta a 100 en ${BASE_YEAR}. El índice de precios de venta empieza en 2007 y no tiene aún ningún trimestre de ${LAST_YEAR}; el tasado y el sueldo llegan a ${NOW}.`,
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
        casa cuesta {region("13")} años de sueldo, en Canarias {region("05")} y
        en el País Vasco {region("16")}. En Castilla-La Mancha, {region("08")}.
        Baleares es la única comunidad que ya pasa de su pico de {PEAK_YEAR},
        cuando costaba {region("04", PEAK_YEAR)}. Elige una comunidad en las
        barras o rodéala en el mapa y la línea de abajo pasa a contar sus años,
        de 2000 a hoy; la línea de tiempo del mapa acota los años.
      </>
    ),
    axis: `años de sueldo bruto medio, ${NOW_SHORT}`,
    figures: {
      years: "Años de sueldo en lo elegido",
      price: "Una casa de 90 m², media de lo elegido",
    },
    trend: {
      axis: "años de sueldo bruto medio, 2000–2026",
      chosen: "Lo elegido",
      all: "Las 17 comunidades juntas",
    },
    note: "Precio y sueldo son los de cada comunidad: no se mezcla un precio provincial con un sueldo autonómico. Ceuta y Melilla tienen precio pero no salen en la encuesta de coste laboral, y quedan fuera de las barras. El mapa es el grafo que lee la página: cada comunidad en el punto de su capital (IGN), con sus años encima, y los de España en Madrid. La línea de tiempo cuenta todos los nodos por año; al elegir o reproducir años, el mapa se queda con los suyos.",
  },

  rise: {
    kicker: "La casa o el sueldo",
    title: "En las 17 comunidades, la casa sube más que el sueldo.",
    body: (
      <>
        Cada punto es una comunidad: a la derecha, cuánto ha subido el precio de
        venta de {BASE_YEAR} a {SALES_YEAR}; arriba, cuánto el sueldo. Por
        debajo de la diagonal, la casa sube más, y ahí están todas. En Madrid el
        precio sube un {regionRise("13", "salesIndex")} y el sueldo un{" "}
        {regionRise("13", "salary")}; en Baleares, un{" "}
        {regionRise("04", "salesIndex")} frente a un{" "}
        {regionRise("04", "salary")}. Donde menos se separan, en Extremadura, el
        precio sube un {regionRise("11", "salesIndex")} y el sueldo un{" "}
        {regionRise("11", "salary")}.
      </>
    ),
    axis: {
      x: `subida del precio de venta, ${BASE_YEAR}–${SALES_YEAR}, %`,
      y: "subida del sueldo bruto medio, %",
    },
    note: `Las dos subidas son de cada comunidad: su índice de precios de vivienda y su coste salarial por trabajador, de ${BASE_YEAR} a ${SALES_YEAR}, el último año entero del índice.`,
  },

  payment: {
    kicker: "La cuota",
    title: "Desde 2021, la cuota ha subido siete puntos.",
    body: (
      <>
        Casi nadie compra al contado. Con una hipoteca del 80 % al tipo y plazo
        medios de cada año, la cuota de esa casa se llevaba el {effortIn(2009)}{" "}
        del sueldo en 2009, el {effortIn(2021)} en 2021 y el{" "}
        {effortIn(LAST_YEAR)} en {NOW}: suben los años de sueldo, de{" "}
        {years(2021)} a {years(LAST_YEAR)}, y el tipo de interés medio, del{" "}
        {rateIn(2021)} al {rateIn(LAST_YEAR)}. El Banco de España lleva la misma
        cuenta para el hogar mediano desde {BANK_YEAR}: en 1990, la cuota se
        llevaba el {bankEffort(1990)} de su renta; en 2021, el{" "}
        {bankEffort(2021)}; hoy, el {bankEffort(LAST_YEAR)}.
      </>
    ),
    series: {
      ours: "Sobre el sueldo de un trabajador (INE y MIVAU)",
      bank: "Sobre la renta del hogar mediano (Banco de España)",
    },
    axis: "% del sueldo o de la renta",
    figures: { effort: "Cuota sobre el sueldo, en los años elegidos" },
    note: "Nuestra cuota es la de un préstamo del 80 % del valor tasado, al tipo de interés y plazo medios de las hipotecas sobre viviendas constituidas cada año (INE), con cuotas mensuales iguales, sobre el sueldo bruto medio; la estadística de hipotecas empieza en 2009. La del Banco de España es su «esfuerzo teórico»: las cuotas del primer año de un préstamo estándar del 80 %, sobre la renta disponible del hogar mediano. Son convenciones para comparar años, no la hipoteca de nadie.",
  },

  young: {
    kicker: "Con 27 años",
    title:
      "Para quien tiene 25 a 29 años, la entrada son más de dos años de sueldo.",
    body: (
      <>
        El banco presta el 80 %. El otro 20 %, más unos impuestos y gastos de
        alrededor del 10 %, hay que tenerlo ahorrado. En {SURVEY_YEAR}, el
        último año de la encuesta que da la mediana y el sueldo por edad, con el
        sueldo mediano son{" "}
        <Read
          format={one}
          relation={ONE_YEAR(SURVEY_YEAR)}
          value={entry("year", "wageMedian")}
        />{" "}
        años de sueldo íntegro. Con el salario medio de 25 a 29 años, la cuota
        se lleva el{" "}
        <Read
          format={pct}
          relation={ONE_YEAR(SURVEY_YEAR)}
          value={effort("year", "wage25to29")}
        />{" "}
        del sueldo, frente al{" "}
        <Read
          format={pct}
          relation={ONE_YEAR(SURVEY_YEAR)}
          value={effort("year", "wageMedian")}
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
      effort: `Cuota sobre el sueldo de 25 a 29 años, ${SURVEY_YEAR}`,
      entry: `Entrada, en años de ese sueldo, ${SURVEY_YEAR}`,
    },
    note: "Este paso usa la Encuesta de Estructura Salarial, la única con la mediana y con el sueldo por edad, que llega a 2024. Para la edad, el INE publica la media y no la mediana, y solo para toda España. El 10 % de impuestos y gastos es una aproximación: el impuesto de transmisiones va del 6 % al 11 % según la comunidad.",
  },

  limits: {
    title: "Lo que estos datos no dicen",
    items: [
      "El valor tasado no es lo que se paga. El precio de venta del INE sí lo es, pero solo como índice, sin euros.",
      "El sueldo es la media por trabajador, no la mediana ni la renta de un hogar: una pareja que cobra dos sueldos tarda la mitad, y la mitad de los trabajadores cobra menos que la media.",
      "Los 90 m², la hipoteca del 80 % y el 10 % de gastos son convenciones para comparar años y comunidades, no el caso de nadie.",
      `${LAST_YEAR} son sus dos primeros trimestres, los publicados. El precio de venta del INE aún no tiene ninguno.`,
      "Antes de 2000 solo está la serie del Banco de España, para toda España y por hogar: las comunidades empiezan en 2000.",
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
          Los datos de esta página dicen que la vivienda vuelve a alejarse del
          sueldo: cuesta lo que no costaba desde 2010, el precio que se paga
          sube más del triple que el sueldo desde 2013, en las 17 comunidades la
          casa gana al salario, y en Baleares y Madrid una vivienda media ya
          cuesta diez años de sueldo íntegro o más. Quien empieza cobra menos
          que la mediana y necesita años solo para la entrada.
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
        Nueve tablas oficiales del INE, del Ministerio de Vivienda, del Banco de
        España y del IGN, cada una fijada por su sha256, se unen por el código
        de cada comunidad y por el año en un solo grafo, con el mismo programa
        de fossil que ejecuta keasy. Las comprobaciones de{" "}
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
