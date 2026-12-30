// The product demos the hero plays, recorded in the keasy repo by `make demo` (e2e/demos/), each in
// light and dark. Paths are under `public/`. A demo listed here is a tab in the hero; with one, the
// hero plays it without tabs. Adding one is copying `e2e/demos/out/<name>-{light,dark}.mp4` and a
// poster into `public/videos/<id>/` and a line below.

import { ChartColumn, MapPin, MessagesSquare, type LucideIcon } from "lucide-react";

import type { Locale } from "@/i18n/ui";

export interface Demo {
  id: string;
  label: string;
  /** The tab's icon, before its label. */
  icon: LucideIcon;
  /** What kind of thing the demo shows, the badge under the video. */
  category: string;
  /** What the demo does, in a sentence or two, under the badge. */
  description: string;
  /** The demo's subtitles and when each starts, in seconds, from `e2e/demos/out/<name>-<theme>.chapters.json`.
   * Shown as the segments of the bar under the video, each as long as its chapter plays; pressing one
   * seeks there. A start is one number when both takes agree, or one per side when they do not (a
   * model's answer takes its own time in each). */
  steps: { text: string; start: number | { light: number; dark: number } }[];
  video: { light: string; dark: string };
  poster: { light: string; dark: string };
}

const files = (id: string) => ({
  video: { light: `/videos/${id}/light.mp4`, dark: `/videos/${id}/dark.mp4` },
  poster: {
    light: `/videos/${id}/poster-light.webp`,
    dark: `/videos/${id}/poster-dark.webp`,
  },
});

export const DEMOS: Demo[] = [
  {
    id: "map",
    label: "Map & time",
    icon: MapPin,
    category: "Graph",
    description:
      "New York’s bike share as a graph: put its stations on a map by longitude and latitude, then play the year each one opened and watch the city fill in.",
    steps: [
      { text: "2,393 stations and the rides between them", start: 0 },
      { text: "Put it on a map: longitude across, latitude up", start: 6.1 },
      { text: "2013–2016: the 548 stations it started with", start: 20.6 },
      { text: "Play: the city fills in, year by year", start: 27.3 },
    ],
    ...files("map"),
  },
  {
    id: "explore",
    label: "Explore",
    icon: ChartColumn,
    category: "Analytics",
    description:
      "Brush one chart and every other chart, and the graph, follows. Then ask about what is left, and the answer is a chart read from the data.",
    // TIMES: from e2e/demos/out/bikes-explore-<theme>.chapters.json, to be filled in.
    steps: [
      { text: "Three charts over the same 2,393 stations", start: 0 },
      { text: "Brush the stations where 4 in 5 rides are electric", start: 5 },
      { text: "Click 2020: both filters at once", start: 11 },
      { text: "The same stations, on the map", start: 17 },
      { text: "Ask about them: the top 5 by trips", start: 23 },
    ],
    ...files("explore"),
  },
  {
    id: "assistant",
    label: "Assistant",
    icon: MessagesSquare,
    category: "Modelling",
    description:
      "Pick your files by hand and say what you want. The Assistant writes the program, fossil checks it, and each change arrives as a chunk to keep or undo.",
    steps: [
      { text: "Pick the files by hand: the stations and their vocabulary", start: 0 },
      { text: "Ask for the stations: the Assistant writes, fossil checks", start: { light: 13.1, dark: 13.2 } },
      { text: "Name it: New York by bike", start: { light: 33, dark: 33.5 } },
      { text: "Add the rides and ask for them: a chunk to keep or undo", start: { light: 40.3, dark: 40.8 } },
      { text: "Keep it", start: { light: 57.2, dark: 57.6 } },
      { text: "Build it: 2,393 stations and their rides", start: { light: 62.7, dark: 63.2 } },
    ],
    ...files("assistant"),
  },
];

/**
 * The demos' words in Spanish, by id: the tab, the badge, the sentence and each chapter, in the order
 * of the English ones. The videos themselves are recorded in English, subtitles included; what would
 * change that is a Spanish take from `make demo`.
 */
const ES: Record<
  string,
  { label: string; category: string; description: string; steps: string[] }
> = {
  map: {
    label: "Mapa y tiempo",
    category: "Grafo",
    description:
      "Las bicis de Nueva York como un grafo: pon sus estaciones en un mapa por longitud y latitud, y reproduce el año en que abrió cada una para ver cómo se llena la ciudad.",
    steps: [
      "2.393 estaciones y los viajes entre ellas",
      "Ponlo en un mapa: longitud a lo ancho, latitud hacia arriba",
      "2013–2016: las 548 estaciones del principio",
      "Play: la ciudad se llena, año a año",
    ],
  },
  explore: {
    label: "Explorar",
    category: "Analítica",
    description:
      "Selecciona en un gráfico y todos los demás, y el grafo, lo siguen. Luego pregunta por lo que queda, y la respuesta es un gráfico leído de los datos.",
    steps: [
      "Tres gráficos sobre las mismas 2.393 estaciones",
      "Selecciona las estaciones donde 4 de cada 5 viajes son eléctricos",
      "Pulsa 2020: los dos filtros a la vez",
      "Las mismas estaciones, en el mapa",
      "Pregunta por ellas: las 5 con más viajes",
    ],
  },
  assistant: {
    label: "Asistente",
    category: "Modelado",
    description:
      "Elige tus ficheros a mano y di lo que quieres. El asistente escribe el programa, fossil lo comprueba y cada cambio llega como un fragmento que puedes conservar o deshacer.",
    steps: [
      "Elige los ficheros a mano: las estaciones y su vocabulario",
      "Pide las estaciones: el asistente escribe, fossil comprueba",
      "Ponle nombre: New York by bike",
      "Añade los viajes y pídelos: un fragmento que conservar o deshacer",
      "Consérvalo",
      "Constrúyelo: 2.393 estaciones y sus viajes",
    ],
  },
};

/** The demos in `lang`: the same videos and chapter times, with the words of that language. */
export const demosIn = (lang: Locale): Demo[] =>
  lang === "en"
    ? DEMOS
    : DEMOS.map((d) => {
        const es = ES[d.id];
        if (!es || es.steps.length !== d.steps.length)
          throw new Error(`demo ${d.id} has no Spanish words`);
        return {
          ...d,
          ...es,
          steps: d.steps.map((step, i) => ({ ...step, text: es.steps[i] })),
        };
      });

/** When `step` starts in the take for `side`. */
export const startOf = (step: Demo["steps"][number], side: "light" | "dark") =>
  typeof step.start === "number" ? step.start : step.start[side];
