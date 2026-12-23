import { Globe, Lock, Monitor, MousePointerClick } from "lucide-react";

import { DashedLine } from "../dashed-line";

import { SectionLabel } from "@/components/section-label";
import { Card, CardContent } from "@/components/ui/card";
import { DEFAULT_LOCALE, type Locale } from "@/i18n/ui";

const COPY = {
  en: {
    label: "Why Keasy",
    title: "Built for the people who know the data",
    lead: "The people closest to the data are often the furthest from it. Keasy closes that gap — without giving up control.",
  },
  es: {
    label: "Por qué Keasy",
    title: "Hecho para quien conoce los datos",
    lead: "Quien está más cerca de los datos suele ser quien más lejos los tiene. Keasy acorta esa distancia, sin perder el control.",
  },
};

const ITEMS_ES = [
  {
    title: "Sin código, sin esperas",
    description:
      "Quien conoce el dominio explora, filtra y pregunta por su cuenta. Sin SQL, sin SPARQL, sin abrir un ticket al equipo de datos.",
  },
  {
    title: "En tu navegador",
    description:
      "Tus ficheros se compilan y se consultan en el propio navegador, en WebAssembly. El servidor queda ligero: guarda quién puede ver qué, no tus datos.",
  },
  {
    title: "Tus datos siguen siendo tuyos",
    description:
      "El corpus nunca sale de tu almacenamiento. Keasy nunca guarda una clave de modelo, y cada organización tiene su propio espacio y sus roles.",
  },
  {
    title: "Abierto por diseño",
    description:
      "Construido sobre estándares abiertos, así que lo que hagas en Keasy se puede llevar a otra parte: sin formatos propietarios, sin ataduras.",
  },
];

const ITEMS = [
  {
    icon: MousePointerClick,
    title: "No code, no waiting",
    description:
      "Domain experts explore, filter and ask on their own. No SQL, no SPARQL, no ticket to the data team.",
  },
  {
    icon: Monitor,
    title: "Runs in your browser",
    description:
      "Your files are compiled and queried right in the browser, in WebAssembly. The server stays light: it keeps who can see what, not your data.",
  },
  {
    icon: Lock,
    title: "Your data stays yours",
    description:
      "The corpus never leaves your storage. Keasy never holds a model key, and every organization has its own workspace and roles.",
  },
  {
    icon: Globe,
    title: "Open by design",
    description:
      "Built on open standards, so what you build in Keasy stays portable — no proprietary formats, no lock-in.",
  },
];

const standards = ["RDF", "SHACL", "ShEx", "Parquet", "OIDC"];

export const Features = ({ lang = DEFAULT_LOCALE }: { lang?: Locale }) => {
  const copy = COPY[lang];
  const items =
    lang === "es"
      ? ITEMS.map((item, i) => ({ ...item, ...ITEMS_ES[i] }))
      : ITEMS;
  return (
    <section id="why-keasy" className="pb-28 lg:pb-32">
      <div className="container">
        <SectionLabel>{copy.label}</SectionLabel>

        {/* Content */}
        <div className="mx-auto mt-10 grid max-w-5xl items-center gap-3 md:gap-0 lg:mt-24 lg:grid-cols-2">
          <h2 className="text-2xl tracking-tight md:text-4xl lg:text-5xl">
            {copy.title}
          </h2>
          <p className="text-muted-foreground leading-snug">{copy.lead}</p>
        </div>

        {/* Value propositions */}
        <Card className="mx-auto mt-8 max-w-6xl rounded-3xl md:mt-12 lg:mt-20">
          <CardContent className="flex p-0 max-lg:flex-col">
            {items.map((item, i) => (
              <div key={i} className="flex flex-1 max-lg:flex-col">
                <div className="flex flex-1 flex-col gap-4 p-6 xl:p-8">
                  <div className="bg-primary/10 text-primary rounded-field flex size-10 items-center justify-center">
                    <item.icon className="size-5" />
                  </div>
                  <h3 className="text-lg font-semibold tracking-tight">
                    {item.title}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {item.description}
                  </p>
                </div>
                {i < items.length - 1 && (
                  <div className="relative hidden lg:block">
                    <DashedLine orientation="vertical" />
                  </div>
                )}
                {i < items.length - 1 && (
                  <div className="relative block lg:hidden">
                    <DashedLine orientation="horizontal" />
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        <p className="text-muted-foreground mt-8 flex flex-wrap justify-center gap-x-4 gap-y-1 font-mono text-xs tracking-wide">
          {standards.map((standard) => (
            <span key={standard}>{standard}</span>
          ))}
        </p>
      </div>
    </section>
  );
};
