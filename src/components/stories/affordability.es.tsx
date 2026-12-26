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

// La historia de la asequibilidad en español: la misma que affordability.en.tsx, cifra a cifra.
// Cada cifra de una frase es un `Read` sobre el grafo; lo que una frase dice con palabras («más del
// triple», «las 17», «siete puntos») es una comprobación en data/stories/affordability/checks.sql.

const { pct, one, whole } = formats("es");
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
    oecd: {
      label: "OCDE, Analytical house price indicators",
      href: "https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ&df[id]=DSD_AN_HOUSE_PRICES%40DF_HOUSE_PRICES&df[ag]=OECD.ECO.MPD",
      reference: `trimestral, España, ${DEMOCRACY_YEAR}–${LAST_YEAR} T2, 2015 = 100`,
      retrieved: "26 dic. 2026",
    },
    notaries: {
      label: "Centro de Información Estadística del Notariado, anexo de tablas",
      href: "https://www.notariado.org/liferay/c/document_library/get_file?uuid=0c5f46fe-5c57-4a02-8a18-6ed5b70ac0c3&groupId=2289837",
      reference: `anual, 2007–${NOTARY_YEAR} (${NOTARY_YEAR} provisional), compraventas de vivienda y préstamos para comprarla`,
      retrieved: "26 dic. 2026",
    },
    buyers: {
      label:
        "INE, Estadística de Transmisiones de Derechos de la Propiedad, tabla 50272",
      href: "https://www.ine.es/jaxiT3/Tabla.htm?t=50272",
      reference: `anual, 2007–${NOTARY_YEAR}, compraventas de vivienda según transmitente y titular`,
      retrieved: "26 dic. 2026",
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
        precio con la renta desde {DEMOCRACY_YEAR}, con lo que se paga de verdad
        en las compraventas, con cada comunidad, con cuántos compran sin
        hipoteca y con lo que cobra quien tiene 27 años.
      </>
    ),
    figures: {
      price: `Una casa de 90 m², tasada, ${NOW_SHORT}`,
      wage: `Sueldo bruto medio por trabajador, ${NOW_SHORT}, al año`,
    },
    note: `El sueldo es el coste salarial por trabajador y mes de la Encuesta Trimestral de Coste Laboral del INE, por doce: el salario bruto, con las pagas extra, de la industria, la construcción y los servicios. Es la única encuesta de salarios que llega desde ${FIRST_YEAR} hasta este año. Es una media: la mediana, que solo da la Encuesta de Estructura Salarial y solo hasta ${SURVEY_YEAR}, queda más abajo. ${LAST_YEAR} son sus dos primeros trimestres, los que están publicados; medio año de sueldo sale un 1 % por debajo del año entero, porque una de las dos pagas extra llega en diciembre. Los 90 m² son una convención, la de un piso familiar.`,
  },

  official: {
    kicker: `Desde ${DEMOCRACY_YEAR}`,
    title: "Frente a la renta, una casa cuesta hoy más del doble que en 1982.",
    body: (
      <>
        La OCDE compara desde los años setenta el precio de la vivienda con la
        renta disponible por habitante, en un índice que vale 100 en 2015. En la
        Transición, en 1978, llegó a {oecd(1978)}; con la crisis de los ochenta
        cayó a {oecd(1982)} en 1982. La primera burbuja lo subió a {oecd(1991)}{" "}
        en 1991, la segunda a {oecd(PEAK_YEAR)} en {PEAK_YEAR}, la crisis lo
        bajó a {oecd(2015)} en 2015 y en {NOW} está en {oecd(LAST_YEAR)}, lo más
        alto desde 2010. En años de sueldo, nuestra cuenta desde {FIRST_YEAR}:{" "}
        {years(FIRST_YEAR)} años, {years(PEAK_YEAR)} en la burbuja,{" "}
        {years(2015)} en 2015 y {years(LAST_YEAR)} ahora. El Banco de España, en
        años de renta del hogar mediano: {bankYears(BANK_YEAR)} en {BANK_YEAR},{" "}
        {bankYears(PEAK_YEAR)} en {PEAK_YEAR} y {bankYears(LAST_YEAR)} hoy.
        Arrastra sobre el gráfico para elegir años.
      </>
    ),
    switch: `La línea de puntos marca ${BANK_YEAR}: hasta 1986 la OCDE usa los precios del área de Madrid (Banco Hipotecario), y desde ${BANK_YEAR}, los de toda España. Parte del salto de ese año es el cambio de fuente, no el mercado.`,
    axis: "precio de la vivienda / renta por habitante, 2015 = 100",
    figures: { years: "Años de sueldo, en los años elegidos" },
    note: `Es el índice de la OCDE de precio de la vivienda sobre renta («price-to-income»): el índice de precios nominales de la vivienda entre la renta disponible nominal por habitante, desestacionalizado, con 2015 = 100; cada año es la media de sus trimestres. No dice cuántos años cuesta una casa, sino cuánto más o menos que en 2015. Los años de sueldo son el valor tasado de 90 m² entre el sueldo bruto medio, y los del Banco de España, una vivienda de 93,75 m² entre la renta del hogar mediano: tres medidas distintas que marcan los mismos tramos. Antes de 1995 no hay precios por comunidad ni antes de ${FIRST_YEAR} sueldos, así que las comunidades empiezan en ${FIRST_YEAR}; no se rellena ni se empalma nada.`,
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
        barras y el grafo de abajo enciende sus años, de {FIRST_YEAR} a hoy.
      </>
    ),
    axis: `años de sueldo bruto medio, ${NOW_SHORT}`,
    figures: {
      years: "Años de sueldo en lo elegido",
      price: "Una casa de 90 m², media de lo elegido",
    },
    graph: (
      <>
        El grafo que lee la página, dibujado como una gráfica: cada punto es una
        comunidad en un año, a la altura de los años de sueldo que costaba una
        casa ese año, y cada año se une al siguiente, así que cada comunidad es
        una línea de {FIRST_YEAR} a {NOW}. España es la línea de otro color, y
        cada raya vertical une una comunidad con España en el mismo año: lo
        lejos que está de la media.
      </>
    ),
    note: "Precio y sueldo son los de cada comunidad: no se mezcla un precio provincial con un sueldo autonómico. Ceuta y Melilla tienen precio pero no salen en la encuesta de coste laboral, y quedan fuera de las barras y del grafo. En el grafo, la horizontal es el año y la vertical los años de sueldo; las comunidades, sin año propio, no se dibujan.",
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

  buyers: {
    kicker: "Quién puede comprar",
    title: "Casi la mitad de las casas se compran sin hipoteca.",
    body: (
      <>
        Según los notarios, en {NOTARY_YEAR} el {cash(NOTARY_YEAR)} de las
        viviendas se compró sin préstamo hipotecario. No es un máximo: en{" "}
        {PEAK_YEAR}, con el crédito fácil, era el {cash(PEAK_YEAR)}; en{" "}
        {BASE_YEAR}, sin crédito, el {cash(BASE_YEAR)}. Desde entonces baja, con
        un repunte en 2023 ({cash(2023)}). Hoy se compra sin hipoteca más que en
        la burbuja y menos que en la crisis. Por comunidades, en la Comunitat
        Valenciana el {regionCash("10")} y en Castilla-La Mancha el{" "}
        {regionCash("08")}; en el País Vasco el {regionCash("16")} y en Madrid
        el {regionCash("13")}. Las empresas compran el {companies(NOTARY_YEAR)}{" "}
        de las viviendas, frente al {companies(BASE_YEAR)} de {BASE_YEAR}: no
        son ellas las que crecen. Quién paga sin hipoteca, estos datos no lo
        dicen: puede ser quien vende otra casa, una herencia, un inversor o un
        comprador de fuera.
      </>
    ),
    series: {
      cash: "Compras sin hipoteca (notarios)",
      companies: "Viviendas que compra una empresa (INE)",
    },
    axis: "% de las compraventas de vivienda",
    regionsAxis: `% de las compras sin hipoteca, ${NOTARY_YEAR}`,
    figures: {
      cash: `Compras sin hipoteca, ${NOTARY_YEAR}`,
      companies: `Viviendas que compra una empresa, ${NOTARY_YEAR}`,
    },
    note: `Las compras sin hipoteca son las compraventas de vivienda firmadas ante notario en el año menos los préstamos hipotecarios firmados ante notario para comprar una vivienda: dos recuentos de las mismas notarías, no cada compra con su préstamo, y la cifra que dan los propios notarios. ${NOTARY_YEAR} es provisional. Restar las hipotecas del INE a sus compraventas no sirve: en ${PEAK_YEAR} da más hipotecas que compras, porque cuenta también refinanciaciones y préstamos a promotores. Lo que compra una empresa es de la Estadística de Transmisiones de Derechos de la Propiedad del INE: las viviendas compradas cuyo nuevo titular es una persona jurídica.`,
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
        años de sueldo íntegro. Con una hipoteca del 80 % al tipo y plazo medios
        de ese año, la cuota se lleva el{" "}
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
      "Las compras sin hipoteca cuentan escrituras, no personas: no dicen quién compra así ni con qué dinero.",
      `${LAST_YEAR} son sus dos primeros trimestres, los publicados. El precio de venta del INE aún no tiene ninguno.`,
      `De ${DEMOCRACY_YEAR} a 1999 no hay años de sueldo: solo el índice de la OCDE, para toda España, y hasta 1986 con precios del área de Madrid. Las comunidades empiezan en ${FIRST_YEAR}.`,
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
        Once tablas del INE, del Ministerio de Vivienda, del Banco de España, de
        la OCDE y del Notariado, cada una fijada por su sha256, se unen por el
        código de cada comunidad y por el año en un solo grafo, con el mismo
        programa de fossil que ejecuta keasy. Las comprobaciones de{" "}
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
