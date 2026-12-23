import { url } from "@/lib/url";

/**
 * The site's two languages and the words its chrome speaks in each: the navbar, the footer, the
 * switch between them, and the frame every data story shares (its loading, its source notes). A
 * page's own copy lives with the page (a story has one file per language); this holds only what
 * more than one page says.
 *
 * English is the default and keeps the URLs it has; Spanish lives under `/es/` (Astro's i18n
 * routing, `prefixDefaultLocale: false`). A page exists in Spanish only once its copy is written:
 * there is no machine fallback, so a reader never meets half a translation. What would reverse
 * it: a third language, or a page we want reachable in Spanish before it is translated.
 */
export const LOCALES = ["en", "es"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

const en = {
  "nav.product": "Product",
  "nav.demos": "See it in action",
  "nav.demos.about": "Six short demos, from a timeline to your own rules",
  "nav.how": "How it works",
  "nav.how.about": "Connect, explore, ask, check and share",
  "nav.sectors": "Sectors",
  "nav.sectors.about": "Housing, healthcare, research, transport and more",
  "nav.why": "Why Keasy",
  "nav.why.about": "No code, in your browser, your data stays yours, open",
  "nav.faq": "FAQ",
  "nav.contact": "Contact",
  "nav.menu": "Open main menu",
  "footer.privacy": "Privacy Policy",
  "language.label": "Language",
  "language.switch": "Español",
  "language.switch.label": "Leer esta página en español",
  "story.step": "Step",
  "story.loading.engine": "Starting a database in your browser",
  "story.loading.fetch": "Fetching the graph keasy built",
  "story.loading.files": "files",
  "story.loading.of": "of",
  "story.loading.attach": "Reading provinces, towns and their links",
  "story.failed": "The graph did not load in this browser:",
  "story.graph.failed": "The graph could not be drawn:",
  "story.source": "Source",
  "story.fetched": "fetched",
  "story.built":
    "keasy built the graph from them: the files with their sha256, the shapes and the mapping are in",
  "story.example": "keasy's example",
  "story.ask": "What this figure asks of the graph",
};

const es: Record<keyof typeof en, string> = {
  "nav.product": "Producto",
  "nav.demos": "Míralo en acción",
  "nav.demos.about":
    "Seis demos cortas, de una línea de tiempo a tus propias reglas",
  "nav.how": "Cómo funciona",
  "nav.how.about": "Conecta, explora, pregunta, comprueba y comparte",
  "nav.sectors": "Sectores",
  "nav.sectors.about": "Vivienda, sanidad, investigación, transporte y más",
  "nav.why": "Por qué Keasy",
  "nav.why.about":
    "Sin código, en tu navegador, tus datos siguen siendo tuyos, abierto",
  "nav.faq": "Preguntas",
  "nav.contact": "Contacto",
  "nav.menu": "Abrir el menú",
  "footer.privacy": "Política de privacidad",
  "language.label": "Idioma",
  "language.switch": "English",
  "language.switch.label": "Read this page in English",
  "story.step": "Paso",
  "story.loading.engine": "Arrancando una base de datos en tu navegador",
  "story.loading.fetch": "Descargando el grafo que construyó keasy",
  "story.loading.files": "ficheros",
  "story.loading.of": "de",
  "story.loading.attach": "Leyendo provincias, municipios y sus enlaces",
  "story.failed": "El grafo no se ha podido cargar en este navegador:",
  "story.graph.failed": "El grafo no se ha podido dibujar:",
  "story.source": "Fuente",
  "story.fetched": "descargada el",
  "story.built":
    "keasy construyó el grafo con ellas: los ficheros con su sha256, las formas y el mapping están en",
  "story.example": "el ejemplo de keasy",
  "story.ask": "Qué le pregunta esta cifra al grafo",
};

export const UI: Record<Locale, typeof en> = { en, es };
export type UIKey = keyof typeof en;

/** The words of `locale`, by key. */
export const t = (locale: Locale) => (key: UIKey) => UI[locale][key];

/** `path` (as `url()` takes it, `/stories/housing/`) in `locale`: Spanish under `/es/`. */
export function localized(path: string, locale: Locale): string {
  if (locale === DEFAULT_LOCALE || !path.startsWith("/")) return url(path);
  return url(`/${locale}${path}`);
}

/** The other language: the one the switch offers. */
export const other = (locale: Locale): Locale =>
  locale === "en" ? "es" : "en";
