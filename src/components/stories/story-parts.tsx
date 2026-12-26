import type { ReactNode } from "react";

import { StatLabel, StatRoot } from "@kanzo-tech/ui";

import { StoryStep } from "./story-engine";
import { Read } from "./story-read";

import type { Locale } from "@/i18n/ui";

// The parts every story is set in: a step with its kicker and title, its lead, a figure card, a
// figure set large in a headline, a program folded under the page, and how a number is written in
// each language. A story's own file says what each step reads and draws; these say how it looks, so
// two stories look like one site.

/** How a figure is written in each language: `12,3 %` in Spanish, `12.3%` in English. */
export function formats(locale: Locale) {
  const tag = locale === "es" ? "es-ES" : "en-GB";
  const space = locale === "es" ? "\u00a0" : "";
  return {
    pct: (n: number) =>
      `${n.toLocaleString(tag, { maximumFractionDigits: 1 })}${space}%`,
    whole: (n: number) => Math.round(n).toLocaleString(tag),
    one: (n: number) =>
      n.toLocaleString(tag, {
        maximumFractionDigits: 1,
        minimumFractionDigits: 1,
      }),
  };
}

export function Step({
  n,
  kicker,
  quote,
  title,
  children,
}: {
  n?: number;
  kicker: string;
  /** What the step answers, said before its title does. */
  quote?: string;
  title: ReactNode;
  children: ReactNode;
}) {
  // The title is inside the step's provider too: a headline quotes figures, and a figure is a query.
  return (
    <StoryStep>
      <section className="flex flex-col gap-4 border-t pt-10" data-step={n}>
        <p className="text-primary text-sm font-medium tracking-wide uppercase">
          {n !== undefined && <>{n} · </>}
          {kicker}
        </p>
        {quote && (
          <p className="font-display text-muted-foreground text-xl italic">
            {quote}
          </p>
        )}
        <h2 className="font-display text-3xl tracking-tight text-balance md:text-4xl">
          {title}
        </h2>
        {children}
      </section>
    </StoryStep>
  );
}

/** The step's lead paragraph. */
export function Lead({ children }: { children: ReactNode }) {
  return (
    <p className="text-muted-foreground max-w-2xl text-lg leading-relaxed">
      {children}
    </p>
  );
}

/** A figure set large inside a headline: the number is the claim, so it is the query's too. */
export function Big(props: Omit<Parameters<typeof Read>[0], "className">) {
  return <Read className="text-primary" {...props} />;
}

export function Figure({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <StatRoot className="bg-card rounded-box border p-4">
      <StatLabel>{label}</StatLabel>
      {children}
    </StatRoot>
  );
}

/** A file the site serves, under its base path. */
export const asset = (path: string) =>
  `${import.meta.env.BASE_URL.replace(/\/?$/, "/")}${path}`;

/** A program the graph was built from, folded under the page as the steps fold their asks. */
export function Program({ label, source }: { label: string; source: string }) {
  return (
    <details className="text-xs">
      <summary className="text-muted-foreground hover:text-foreground cursor-pointer select-none">
        {label}
      </summary>
      <pre className="bg-muted text-foreground mt-2 overflow-x-auto rounded-md p-3 text-[11px] leading-snug">
        {source}
      </pre>
    </details>
  );
}
