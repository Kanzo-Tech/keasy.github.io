import { url } from "@/lib/url";

/**
 * The site's two languages and the words its chrome speaks in each: the navbar, the footer, the
 * switch between them. A page's own copy lives with the page (a story has one file per language);
 * this holds only what every page shares.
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
  "language.switch": "Español",
  "language.switch.label": "Leer esta página en español",
};

const es: Record<keyof typeof en, string> = {
  "nav.product": "Producto",
  "nav.demos": "Míralo en acción",
  "nav.demos.about": "Seis demos cortas, de una línea de tiempo a tus propias reglas",
  "nav.how": "Cómo funciona",
  "nav.how.about": "Conecta, explora, pregunta, comprueba y comparte",
  "nav.sectors": "Sectores",
  "nav.sectors.about": "Vivienda, sanidad, investigación, transporte y más",
  "nav.why": "Por qué Keasy",
  "nav.why.about": "Sin código, en tu navegador, tus datos siguen siendo tuyos, abierto",
  "nav.faq": "Preguntas",
  "nav.contact": "Contacto",
  "nav.menu": "Abrir el menú",
  "footer.privacy": "Política de privacidad",
  "language.switch": "English",
  "language.switch.label": "Read this page in English",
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
export const other = (locale: Locale): Locale => (locale === "en" ? "es" : "en");
