import { useEffect, useRef, useState } from "react";

import { ArrowRight, Maximize2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { demosIn, startOf, type Demo } from "@/content/demos";
import { useTheme, type Theme } from "@/hooks/use-theme";
import { DEFAULT_LOCALE, localized, type Locale } from "@/i18n/ui";
import { url } from "@/lib/url";
import { cn } from "@/lib/utils";

const COPY = {
  en: {
    badge: "Visual data exploration, with AI",
    title: "See your data. Ask it anything.",
    lead: "Connect it where it lives. Every column a chart, every click a filter, every question a query you can see.",
    demo: "Book a demo",
    more: "See what it can do",
    tabs: "Product demos",
    full: "Watch full screen",
    video: (label: string) => `${label} demo`,
    chapters: "Chapters",
    chapter: (n: number, text: string) => `Chapter ${n}: ${text}`,
  },
  es: {
    badge: "Exploración visual de datos, con IA",
    title: "Mira tus datos. Pregúntales lo que quieras.",
    lead: "Conéctalos donde estén. Cada columna, un gráfico; cada clic, un filtro; cada pregunta, una consulta que puedes ver.",
    demo: "Pide una demo",
    more: "Mira lo que hace",
    tabs: "Demos del producto",
    full: "Ver a pantalla completa",
    video: (label: string) => `Demo: ${label}`,
    chapters: "Capítulos",
    chapter: (n: number, text: string) => `Capítulo ${n}: ${text}`,
  },
};
type Copy = (typeof COPY)["en"];

export const Hero = ({ lang = DEFAULT_LOCALE }: { lang?: Locale }) => {
  const copy = COPY[lang];
  const DEMOS = demosIn(lang);
  const [active, setActive] = useState(DEMOS[0].id);
  const demo = DEMOS.find((d) => d.id === active) ?? DEMOS[0];

  return (
    <section id="product" className="pt-28 lg:pt-40">
      <div className="container flex flex-col items-center text-center">
        <a
          href="#capabilities"
          className="border-primary/25 bg-primary/8 text-foreground hover:bg-primary/12 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm transition-colors"
        >
          <span className="bg-primary size-1.5 rounded-full" />
          {copy.badge}
          <ArrowRight className="size-3.5" />
        </a>

        <h1 className="text-foreground mt-6 max-w-3xl text-4xl tracking-tight text-balance md:text-5xl lg:text-6xl">
          {copy.title}
        </h1>

        <p className="text-muted-foreground mt-5 max-w-2xl text-lg text-balance md:text-xl">
          {copy.lead}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button size="lg" asChild>
            <a href="mailto:contact@kanzo.tech">{copy.demo}</a>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <a href={`${localized("/", lang)}#capabilities`}>
              {copy.more}
              <ArrowRight />
            </a>
          </Button>
        </div>
      </div>

      <div className="container mt-14 mb-24 md:mt-16 lg:mb-32">
        {DEMOS.length > 1 && (
          <DemoTabs
            active={demo.id}
            copy={copy}
            demos={DEMOS}
            onSelect={setActive}
          />
        )}

        <DemoPlayer copy={copy} demo={demo} demos={DEMOS} />
      </div>
    </section>
  );
};

/** The demos' tabs, in as few rows as fit, each row holding as many as the next (4 + 3, never 6 + 1),
 * like `text-wrap: balance` for words. Until measured, and without script, they are one row that wraps. */
/** `items` in `n` rows, in order, the first ones holding one more when they do not divide evenly. */
const split = <T,>(items: T[], n: number): T[][] => {
  const size = Math.floor(items.length / n);
  const longer = items.length % n;
  let at = 0;
  return Array.from({ length: n }, (_, i) =>
    items.slice(at, (at += size + (i < longer ? 1 : 0))),
  );
};

const DemoTabs = ({
  active,
  copy,
  demos: DEMOS,
  onSelect,
}: {
  active: string;
  copy: Copy;
  demos: Demo[];
  onSelect: (id: string) => void;
}) => {
  const list = useRef<HTMLDivElement>(null);
  const [rows, setRows] = useState(1);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const fit = () => {
      const gap = parseFloat(getComputedStyle(el).rowGap) || 0;
      const widths = [...el.querySelectorAll<HTMLElement>("[role=tab]")].map(
        (t) => t.offsetWidth,
      );
      for (let n = 1; n <= widths.length; n++) {
        const fits = split(widths, n).every(
          (row) =>
            row.reduce((a, b) => a + b, 0) + gap * (row.length - 1) <=
            el.clientWidth,
        );
        if (fits || n === widths.length) return setRows(n);
      }
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={list}
      role="tablist"
      aria-label={copy.tabs}
      className="mb-6 flex flex-col items-center gap-2"
    >
      {split(DEMOS, rows).map((row, i) => (
        <div
          key={i}
          role="none"
          className="flex flex-wrap justify-center gap-2"
        >
          {row.map((d) => (
            <button
              key={d.id}
              role="tab"
              aria-selected={d.id === active}
              aria-controls="demo-player"
              onClick={() => onSelect(d.id)}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-full border py-1.5 pr-3 pl-2.5 text-sm transition-colors sm:gap-2 sm:pr-4 sm:pl-3.5",
                d.id === active
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background text-muted-foreground hover:text-foreground",
              )}
            >
              <d.icon aria-hidden className="size-4" />
              {d.label}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
};

/** A window onto the app, on the brand's glow: a soft green by day, the neon by night. Its bar has a
 * button to watch it full screen. Under it, the demo's chapters, then what kind of thing it shows
 * and what it does. */
function DemoPlayer({
  copy,
  demo,
  demos: DEMOS,
}: {
  copy: Copy;
  demo: Demo;
  demos: Demo[];
}) {
  const theme = useTheme();
  // Every demo's video for the side worn is in the page: a tab shows its own and plays it from the
  // top, at once, while the others wait paused. The shown one loads first; the rest only once it can
  // play through (`warm`), so the page's first load carries one video, not all of them.
  const videos = useRef(new Map<string, HTMLVideoElement>());
  const [warm, setWarm] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const side = theme ?? "light";

  useEffect(() => {
    for (const [id, v] of videos.current) {
      if (id === demo.id) {
        v.currentTime = 0;
        void v.play();
      } else v.pause();
    }
    setTime(0);
    setDuration(videos.current.get(demo.id)?.duration || 0);
  }, [demo.id, theme]);

  const seek = (start: number) => {
    const v = videos.current.get(demo.id);
    if (!v) return;
    v.currentTime = start;
    setTime(start);
    void v.play();
  };

  const enlarge = () => {
    const v = videos.current.get(demo.id) as
      (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | undefined;
    if (!v) return;
    if (v.requestFullscreen) void v.requestFullscreen();
    else v.webkitEnterFullscreen?.(); // iOS Safari has no Fullscreen API on elements, only on video.
  };

  return (
    <div id="demo-player" className="relative mx-auto max-w-6xl">
      <div
        aria-hidden
        className="bg-primary/15 dark:bg-primary/20 absolute -inset-x-6 -inset-y-8 -z-10 rounded-[3rem] blur-3xl md:-inset-x-12"
      />
      <div className="bg-card rounded-box overflow-hidden border shadow-xl">
        <div className="bg-muted/60 flex h-9 items-center gap-1.5 border-b px-3">
          <span className="bg-border size-2.5 rounded-full" />
          <span className="bg-border size-2.5 rounded-full" />
          <span className="bg-border size-2.5 rounded-full" />
          <button
            type="button"
            onClick={enlarge}
            aria-label={copy.full}
            title={copy.full}
            className="text-muted-foreground hover:text-foreground rounded-selector ml-auto p-1 transition-colors"
          >
            <Maximize2 className="size-3.5" />
          </button>
        </div>
        <div className="relative aspect-video w-full">
          {theme ? (
            DEMOS.map((d) => (
              <video
                key={`${d.id}-${theme}`}
                ref={(v) => {
                  if (v) videos.current.set(d.id, v);
                  else videos.current.delete(d.id);
                }}
                src={url(d.video[theme])}
                poster={url(d.poster[theme])}
                aria-label={copy.video(d.label)}
                aria-hidden={d.id !== demo.id}
                autoPlay={d.id === demo.id}
                muted
                loop
                playsInline
                preload={d.id === demo.id || warm ? "auto" : "none"}
                onCanPlayThrough={() => {
                  if (d.id === demo.id) setWarm(true);
                }}
                onDurationChange={(e) => {
                  if (d.id === demo.id)
                    setDuration(e.currentTarget.duration || 0);
                }}
                onTimeUpdate={(e) => {
                  if (d.id === demo.id) setTime(e.currentTarget.currentTime);
                }}
                className={cn(
                  "absolute inset-0 size-full object-cover transition-opacity duration-300",
                  d.id === demo.id
                    ? "opacity-100"
                    : "pointer-events-none opacity-0",
                )}
              />
            ))
          ) : (
            <>
              <img
                src={url(demo.poster.light)}
                alt=""
                className="absolute inset-0 size-full object-cover dark:hidden"
              />
              <img
                src={url(demo.poster.dark)}
                alt=""
                className="absolute inset-0 hidden size-full object-cover dark:block"
              />
            </>
          )}
        </div>
      </div>

      <Chapters
        copy={copy}
        demo={demo}
        side={side}
        time={time}
        duration={duration}
        onSeek={seek}
      />

      <div className="mx-auto mt-14 flex max-w-3xl flex-col items-center gap-3.5 text-center">
        <span className="bg-primary/10 text-primary rounded-full px-2.5 py-1 text-xs font-semibold tracking-wider uppercase">
          {demo.category}
        </span>
        <p className="text-foreground text-base leading-relaxed text-balance md:text-lg">
          {demo.description}
        </p>
      </div>
    </div>
  );
}

/** The video's chapters as one segmented bar: each segment as wide as its chapter plays, the one
 * playing filling as it goes and the ones before it full. Pressing a segment seeks there. Under it,
 * which chapter of how many, and what it shows. */
function Chapters({
  copy,
  demo,
  side,
  time,
  duration,
  onSeek,
}: {
  copy: Copy;
  demo: Demo;
  side: Theme;
  time: number;
  duration: number;
  onSeek: (start: number) => void;
}) {
  const starts = demo.steps.map((step) => startOf(step, side));
  const current = Math.max(
    0,
    starts.findLastIndex((start) => start <= time + 0.05),
  );
  // The last chapter runs to the end of the video, which only the element knows; until it does, it
  // is as long as the others on average.
  const ends = starts.map((_, i) =>
    i < starts.length - 1
      ? starts[i + 1]
      : duration > starts[i]
        ? duration
        : starts[i] + (starts[i] / i || 1),
  );
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div className="mt-5">
      <div role="group" aria-label={copy.chapters} className="flex gap-1">
        {demo.steps.map((step, i) => {
          const length = ends[i] - starts[i];
          const progress =
            i < current
              ? 1
              : i > current
                ? 0
                : Math.min(1, Math.max(0, (time - starts[i]) / length));
          return (
            <button
              key={step.text}
              type="button"
              onClick={() => onSeek(starts[i])}
              aria-label={copy.chapter(i + 1, step.text)}
              aria-current={i === current ? "step" : undefined}
              style={{ flexGrow: length, flexBasis: 0 }}
              className="group min-w-0 py-2"
            >
              <span className="bg-border group-hover:bg-muted-foreground/40 block h-1 overflow-hidden rounded-full transition-colors">
                <span
                  className="bg-primary block h-full transition-[width] duration-300 ease-linear"
                  style={{ width: `${progress * 100}%` }}
                />
              </span>
            </button>
          );
        })}
      </div>
      <p className="text-muted-foreground mt-1 text-[13px]" aria-live="polite">
        <span className="font-mono">
          {pad(current + 1)} / {pad(demo.steps.length)}
        </span>
        {" · "}
        <span className="text-foreground">{demo.steps[current].text}</span>
      </p>
    </div>
  );
}
