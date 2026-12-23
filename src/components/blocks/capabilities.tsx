import { DashedLine } from "@/components/dashed-line";
import { SectionLabel } from "@/components/section-label";
import { DEFAULT_LOCALE, type Locale } from "@/i18n/ui";
import { cn } from "@/lib/utils";

// The demos themselves play in the hero; here is the path through them, in four steps.
const COPY = {
  en: {
    label: "How it works",
    title: "From a question to an answer, in a few clicks",
    lead: "Your data stops being a pile of files and becomes one connected body of knowledge. Four steps, all in your browser, all on your own.",
    lead2: "One filter, everywhere.",
    rest: "A click on a chart, a lasso on the graph, a window of time, an answer from Ask or a rule — each narrows every other view at once.",
    steps: [
      {
        title: "Connect",
        description:
          "Point Keasy at your files where they live. They are mapped in your browser into one graph, typed and linked — nothing is copied to us.",
      },
      {
        title: "Explore",
        description:
          "Every column gets a chart. Place points by any column, follow the links, play time forward — and one filter moves every view.",
      },
      {
        title: "Ask",
        description:
          "Ask in plain words. Every answer is a query over what’s in view, with its chart, so you can check it.",
      },
      {
        title: "Check and share",
        description:
          "Hold the data to your rules, keep what conforms, and turn what you found into a dashboard the team shares.",
      },
    ],
  },
  es: {
    label: "Cómo funciona",
    title: "De una pregunta a una respuesta, en unos clics",
    lead: "Tus datos dejan de ser un montón de ficheros y pasan a ser un solo conocimiento conectado. Cuatro pasos, todos en tu navegador, sin depender de nadie.",
    lead2: "Un filtro, en todas partes.",
    rest: "Un clic en un gráfico, un lazo en el grafo, una ventana de tiempo, una respuesta de Preguntar o una regla: cada uno acota todas las demás vistas a la vez.",
    steps: [
      {
        title: "Conecta",
        description:
          "Apunta Keasy a tus ficheros donde estén. Se mapean en tu navegador a un solo grafo, con tipos y enlaces; no se nos copia nada.",
      },
      {
        title: "Explora",
        description:
          "Cada columna tiene su gráfico. Coloca los puntos por cualquier columna, sigue los enlaces, haz avanzar el tiempo; y un filtro mueve todas las vistas.",
      },
      {
        title: "Pregunta",
        description:
          "Pregunta con tus palabras. Cada respuesta es una consulta sobre lo que tienes a la vista, con su gráfico, para que puedas comprobarla.",
      },
      {
        title: "Comprueba y comparte",
        description:
          "Contrasta los datos con tus reglas, quédate con lo que cumple y convierte lo que encontraste en un panel que comparte el equipo.",
      },
    ],
  },
};

export const Capabilities = ({ lang = DEFAULT_LOCALE }: { lang?: Locale }) => {
  const { steps, ...copy } = COPY[lang];
  return (
    <section id="capabilities" className="pb-28 lg:pb-32">
      <div className="container">
        <SectionLabel>{copy.label}</SectionLabel>

        <div className="mx-auto mt-10 grid max-w-5xl items-center gap-3 md:gap-0 lg:mt-20 lg:grid-cols-2">
          <h2 className="text-3xl tracking-tight md:text-4xl lg:text-5xl">
            {copy.title}
          </h2>
          <p className="text-muted-foreground leading-snug lg:pl-10">
            {copy.lead}
          </p>
        </div>

        <div className="mx-auto mt-12 max-w-6xl lg:mt-20">
          <DashedLine />
          <ol className="grid sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
              <li
                key={step.title}
                className={cn(
                  "relative flex flex-col gap-3 px-0 py-8 sm:px-6",
                  i === 0 && "lg:pl-0",
                  i === steps.length - 1 && "lg:pr-0",
                )}
              >
                <span className="text-primary font-mono text-xs font-medium tracking-[0.15em]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="font-display text-xl font-medium tracking-tight">
                  {step.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {step.description}
                </p>
                {i < steps.length - 1 && (
                  <DashedLine
                    orientation="vertical"
                    className="absolute top-0 right-0 max-lg:hidden"
                  />
                )}
              </li>
            ))}
          </ol>
          <DashedLine />
        </div>

        <p className="font-display mx-auto mt-12 max-w-3xl text-center text-xl leading-snug font-medium text-balance md:text-2xl lg:mt-16">
          <span className="text-primary">{copy.lead2}</span> {copy.rest}
        </p>
      </div>
    </section>
  );
};
