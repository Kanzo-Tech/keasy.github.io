import { useEffect, useRef, useState } from "react";

import {
  Bus,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  HeartPulse,
  House,
  Landmark,
  Truck,
  Users,
  type LucideIcon,
} from "lucide-react";

import { SectionLabel } from "@/components/section-label";
import { Button } from "@/components/ui/button";
import { DEFAULT_LOCALE, localized, type Locale } from "@/i18n/ui";

type Art = "bars" | "dots" | "lines";

/** A question a sector asks, and its data story (its path, `/stories/<name>/`) once it exists. */
interface Question {
  question: string;
  story?: string;
}

interface Sector {
  icon: LucideIcon;
  title: string;
  /** Its questions: one until a sector has a second story, which then has its own line on the card. */
  questions: Question[];
  art: Art;
  /** The art's ground and ink, one chart colour each, so both follow the theme. */
  tint: string;
  ink: string;
}

// A card per sector: each question links to its story once it exists, and until then is the
// question the story will answer. Housing has two, so its card holds both rather than taking a
// second card from the sectors still waiting for one.
const sectors: Sector[] = [
  {
    icon: House,
    title: "Housing",
    questions: [
      {
        question:
          "If millions of homes stand empty, why is it so hard to find one?",
        story: "/stories/housing/",
      },
      {
        question: "How many years of pay does a home cost?",
        story: "/stories/affordability/",
      },
    ],
    art: "bars",
    tint: "bg-chart-8/12",
    ink: "fill-chart-8",
  },
  {
    icon: HeartPulse,
    title: "Healthcare",
    questions: [
      { question: "Do rural patients wait longer for the same surgery?" },
    ],
    art: "dots",
    tint: "bg-chart-5/12",
    ink: "fill-chart-5",
  },
  {
    icon: Users,
    title: "Social research",
    questions: [
      { question: "Who is falling out of the job market, and where?" },
    ],
    art: "lines",
    tint: "bg-chart-4/12",
    ink: "fill-chart-4",
  },
  {
    icon: FlaskConical,
    title: "Research",
    questions: [
      {
        question: "Does public research money keep going to the same few labs?",
      },
    ],
    art: "dots",
    tint: "bg-chart-1/12",
    ink: "fill-chart-1",
  },
  {
    icon: Landmark,
    title: "Public spending",
    questions: [
      {
        question:
          "Which contracts are split to stay just under the tender threshold?",
      },
    ],
    art: "lines",
    tint: "bg-chart-3/12",
    ink: "fill-chart-3",
  },
  {
    icon: Bus,
    title: "Transport",
    questions: [
      {
        question:
          "Which neighbourhoods are over an hour from a hospital by bus?",
      },
    ],
    art: "dots",
    tint: "bg-chart-2/12",
    ink: "fill-chart-2",
  },
  {
    icon: Truck,
    title: "Urban logistics",
    questions: [
      { question: "How many delivery vans cross the city centre half empty?" },
    ],
    art: "bars",
    tint: "bg-chart-6/12",
    ink: "fill-chart-6",
  },
];

// The art is decoration, drawn from a fixed seed so the server and the browser draw the same marks.
type Mark = { x: number; y: number; w: number; h: number; r: number };

function marks(art: Art, seed: number): Mark[] {
  const rnd = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const round = (n: number) => Math.round(n * 10) / 10;
  if (art === "bars")
    return Array.from({ length: 11 }, (_, i) => {
      const h = round(20 + rnd() * 80);
      return { x: i * 24, y: round(110 - h), w: 16, h, r: 3 };
    });
  if (art === "dots")
    return Array.from({ length: 34 }, () => ({
      x: round(rnd() * 250),
      y: round(rnd() * 100),
      w: 9,
      h: 9,
      r: 4.5,
    }));
  return Array.from({ length: 5 }, (_, i) => ({
    x: round(rnd() * 40),
    y: 10 + i * 22,
    w: round(140 + rnd() * 120),
    h: 8,
    r: 4,
  }));
}

const COPY = {
  en: {
    label: "Sectors",
    title: "The questions each sector asks",
    lead: "Data spread over many files and many hands, and experts who need answers without a data team in between. One data story per sector, soon.",
    previous: "Previous sectors",
    next: "Next sectors",
    read: "Read the data story",
    soon: "Data story · soon",
  },
  es: {
    label: "Sectores",
    title: "Las preguntas de cada sector",
    lead: "Datos repartidos en muchos ficheros y muchas manos, y expertos que necesitan respuestas sin un equipo de datos de por medio. Una historia de datos por sector, pronto.",
    previous: "Sectores anteriores",
    next: "Sectores siguientes",
    read: "Lee la historia de datos",
    soon: "Historia de datos · pronto",
  },
};
type Copy = (typeof COPY)["en"];

/** Each sector's title and questions in Spanish, in the order of `sectors` and of its questions. */
const SECTORS_ES: { title: string; questions: string[] }[] = [
  {
    title: "Vivienda",
    questions: [
      "Si hay millones de casas vacías, ¿por qué cuesta tanto encontrar una?",
      "¿Cuántos años de sueldo cuesta una casa?",
    ],
  },
  {
    title: "Sanidad",
    questions: ["¿Esperan más los pacientes rurales por la misma operación?"],
  },
  {
    title: "Investigación social",
    questions: ["¿Quién se está quedando fuera del mercado laboral, y dónde?"],
  },
  {
    title: "Investigación",
    questions: [
      "¿Sigue yendo el dinero público de investigación a los mismos pocos laboratorios?",
    ],
  },
  {
    title: "Gasto público",
    questions: [
      "¿Qué contratos se trocean para quedarse justo por debajo del umbral de licitación?",
    ],
  },
  {
    title: "Transporte",
    questions: [
      "¿Qué barrios están a más de una hora de un hospital en autobús?",
    ],
  },
  {
    title: "Logística urbana",
    questions: [
      "¿Cuántas furgonetas de reparto cruzan el centro medio vacías?",
    ],
  },
];

export const UseCases = ({ lang = DEFAULT_LOCALE }: { lang?: Locale }) => {
  const copy = COPY[lang];
  const shown =
    lang === "es"
      ? sectors.map((s, i) => ({
          ...s,
          title: SECTORS_ES[i].title,
          questions: s.questions.map((q, j) => ({
            ...q,
            question: SECTORS_ES[i].questions[j],
          })),
        }))
      : sectors;
  const track = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const measure = () => {
    const el = track.current;
    if (!el) return;
    setEdges({
      start: el.scrollLeft <= 1,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 1,
    });
  };

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const page = (direction: 1 | -1) => {
    const el = track.current;
    const card = el?.querySelector("li");
    if (!el || !card) return;
    // A card and the gap after it, as many as fit in view.
    const step = card.getBoundingClientRect().width + 16;
    const perView = Math.max(1, Math.floor(el.clientWidth / step));
    el.scrollBy({ left: direction * step * perView, behavior: "smooth" });
  };

  return (
    <section id="use-cases" className="overflow-x-clip pb-28 lg:pb-32">
      <div className="container">
        <SectionLabel>{copy.label}</SectionLabel>

        <div className="mt-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between lg:mt-20">
          <div className="flex max-w-2xl flex-col gap-4">
            <h2 className="text-3xl tracking-tight text-balance md:text-4xl lg:text-5xl">
              {copy.title}
            </h2>
            <p className="text-muted-foreground leading-snug">{copy.lead}</p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Button
              variant="outline"
              size="icon-lg"
              className="rounded-full"
              aria-label={copy.previous}
              aria-controls="sectors"
              disabled={edges.start}
              onClick={() => page(-1)}
            >
              <ChevronLeft />
            </Button>
            <Button
              variant="outline"
              size="icon-lg"
              className="rounded-full"
              aria-label={copy.next}
              aria-controls="sectors"
              disabled={edges.end}
              onClick={() => page(1)}
            >
              <ChevronRight />
            </Button>
          </div>
        </div>

        {/* The track runs out to the viewport's right edge, past the container, so the next card
            shows that there is more. */}
        <ul
          id="sectors"
          ref={track}
          onScroll={measure}
          className="mt-10 mr-[calc(50%-50vw)] flex snap-x snap-mandatory scroll-px-0 gap-4 overflow-x-auto pr-[calc(50vw-50%)] pb-2 [scrollbar-width:none] lg:mt-12"
        >
          {shown.map((sector, i) => (
            <li key={sector.title} className="shrink-0 snap-start">
              <SectorCard
                copy={copy}
                lang={lang}
                sector={sector}
                seed={i + 3}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

function SectorCard({
  copy,
  lang,
  sector: { icon: Icon, title, questions, art, tint, ink },
  seed,
}: {
  copy: Copy;
  lang: Locale;
  sector: Sector;
  seed: number;
}) {
  const quote = (question: string) =>
    lang === "es" ? `«${question}»` : `“${question}”`;
  const story = questions.some((q) => q.story);
  // One question is the whole card, linked as a whole; two are a link each.
  const only = questions.length === 1 ? questions[0] : undefined;
  const card = (
    <article className="bg-card rounded-box flex h-80 w-68 flex-col overflow-hidden border">
      <div className={`relative h-32 shrink-0 ${tint}`}>
        <span className="bg-background text-primary absolute top-3.5 left-3.5 z-10 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold shadow-xs">
          <span className="bg-primary size-1.5 rounded-full" />
          {story ? copy.read : copy.soon}
        </span>
        <svg
          aria-hidden
          viewBox="0 0 264 110"
          className={`absolute right-4 bottom-3 h-[5.5rem] w-[13.5rem] opacity-80 ${ink}`}
        >
          {marks(art, seed).map((m, j) => (
            <rect key={j} x={m.x} y={m.y} width={m.w} height={m.h} rx={m.r} />
          ))}
        </svg>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <span className="bg-muted text-foreground inline-flex items-center gap-1.5 self-start rounded-full border px-2.5 py-1 text-xs font-medium">
          <Icon aria-hidden className="text-primary size-3.5" />
          {title}
        </span>
        {only ? (
          <p className="font-display text-lg leading-snug font-medium tracking-tight">
            {quote(only.question)}
          </p>
        ) : (
          questions.map(({ question, story: path }) => (
            <p
              className="font-display leading-snug font-medium tracking-tight"
              key={question}
            >
              {path ? (
                <a
                  className="hover:text-primary underline-offset-4 hover:underline"
                  href={localized(path, lang)}
                >
                  {quote(question)}
                </a>
              ) : (
                quote(question)
              )}
            </p>
          ))
        )}
      </div>
    </article>
  );
  if (!only?.story) return card;
  return (
    <a
      href={localized(only.story, lang)}
      className="rounded-box block transition-shadow hover:shadow-md"
    >
      {card}
    </a>
  );
}
