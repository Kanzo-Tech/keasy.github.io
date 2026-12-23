import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DEFAULT_LOCALE, type Locale } from "@/i18n/ui";

const COPY = {
  en: {
    title: "Stop waiting for data. Start exploring it.",
    lead: "We’ll show you Keasy on data like yours.",
    demo: "Book a demo",
  },
  es: {
    title: "Deja de esperar a los datos. Empieza a explorarlos.",
    lead: "Te enseñamos Keasy con datos como los tuyos.",
    demo: "Pide una demo",
  },
} satisfies Record<Locale, Record<string, string>>;

/** The closing call to action, on the brand fill: deep green by day, the neon by night. */
export const CTA = ({ lang = DEFAULT_LOCALE }: { lang?: Locale }) => {
  const copy = COPY[lang];
  return (
    <section id="contact" className="container">
      <div className="bg-primary text-primary-foreground rounded-box relative overflow-hidden px-6 py-14 md:px-14 md:py-20">
        <div
          aria-hidden
          className="bg-primary-foreground/10 absolute -top-24 -right-24 size-72 rounded-full blur-3xl"
        />
        <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div className="max-w-xl">
            <h2 className="text-3xl tracking-tight text-balance md:text-4xl lg:text-5xl">
              {copy.title}
            </h2>
            <p className="text-primary-foreground/80 mt-4 text-lg">
              {copy.lead}
            </p>
          </div>
          <Button
            size="lg"
            variant="secondary"
            className="bg-primary-foreground text-primary hover:bg-primary-foreground/90 shrink-0"
            asChild
          >
            <a href="mailto:contact@kanzo.tech">
              {copy.demo}
              <ArrowRight />
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
};
