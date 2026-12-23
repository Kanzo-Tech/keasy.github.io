import { useState, useEffect } from "react";

import { ChevronRight } from "lucide-react";
import { SiGithub } from "react-icons/si";

import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { GITHUB_URL } from "@/consts";
import {
  DEFAULT_LOCALE,
  LOCALES,
  UI,
  localized,
  t,
  type Locale,
} from "@/i18n/ui";
import { url } from "@/lib/url";
import { cn } from "@/lib/utils";

/**
 * The navbar's links, in `lang`: anchors on the home page, and the logo. The home page is in English only, so a
 * Spanish page links to it there rather than to an `/es/` that does not exist. What would reverse
 * it: a Spanish home page, and then `localized("/", lang)`.
 */
const items = (lang: Locale) => {
  const say = t(lang);
  const home = (anchor: string) => `${url("/")}${anchor}`;
  return [
    {
      label: say("nav.product"),
      href: "#capabilities",
      dropdownItems: [
        {
          title: say("nav.demos"),
          href: home("#product"),
          description: say("nav.demos.about"),
        },
        {
          title: say("nav.how"),
          href: home("#capabilities"),
          description: say("nav.how.about"),
        },
        {
          title: say("nav.sectors"),
          href: home("#use-cases"),
          description: say("nav.sectors.about"),
        },
        {
          title: say("nav.why"),
          href: home("#why-keasy"),
          description: say("nav.why.about"),
        },
      ],
    },
    // Pricing and Blog: re-enable when pricing is defined and posts are ready.
    { label: say("nav.faq"), href: home("#faq") },
    { label: say("nav.contact"), href: home("#contact") },
  ];
};

/**
 * `path`, given by a page that exists in both languages, draws the language switch: both codes in
 * one pill, the page's own marked and the other a link to the same page in that language, so the
 * reader sees where they are and where they can go. A page in one language only has none.
 */
function LanguageSwitch({ lang, path }: { lang: Locale; path: string }) {
  return (
    <div
      aria-label={t(lang)("language.label")}
      className="bg-muted flex items-center rounded-full p-0.5 text-xs font-medium"
      role="group"
    >
      {LOCALES.map((l) =>
        l === lang ? (
          <span
            aria-current="page"
            className="bg-background text-foreground rounded-full px-2.5 py-1 shadow-xs"
            key={l}
            lang={l}
          >
            {l.toUpperCase()}
          </span>
        ) : (
          <a
            aria-label={UI[lang]["language.switch.label"]}
            className="text-muted-foreground hover:text-foreground rounded-full px-2.5 py-1 transition-colors"
            href={localized(path, l)}
            hrefLang={l}
            key={l}
            lang={l}
            title={UI[lang]["language.switch"]}
          >
            {l.toUpperCase()}
          </a>
        ),
      )}
    </div>
  );
}

export const Navbar = ({
  lang = DEFAULT_LOCALE,
  path,
}: {
  lang?: Locale;
  path?: string;
}) => {
  const ITEMS = items(lang);
  const say = t(lang);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [pathname, setPathname] = useState("");

  useEffect(() => {
    setPathname(window.location.pathname);
  }, []);

  return (
    <section
      className={cn(
        "bg-background/70 absolute left-1/2 z-50 w-[min(90%,700px)] -translate-x-1/2 rounded-4xl border backdrop-blur-md transition-all duration-300",
        "top-5 lg:top-12",
      )}
    >
      <div className="flex items-center justify-between px-6 py-3">
        <a
          href={url("/")}
          className="flex shrink-0 items-center gap-2"
        >
          <Logo className="h-5 md:h-6" />
        </a>

        {/* Desktop Navigation */}
        <NavigationMenu className="max-lg:hidden">
          <NavigationMenuList>
            {ITEMS.map((link) =>
              link.dropdownItems ? (
                <NavigationMenuItem key={link.label} className="">
                  <NavigationMenuTrigger className="data-[state=open]:bg-accent/50 bg-transparent! px-1.5">
                    {link.label}
                  </NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <ul className="w-[400px] space-y-2 p-4">
                      {link.dropdownItems.map((item) => (
                        <li key={item.title}>
                          <a
                            href={item.href}
                            className="group hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground flex items-center gap-4 rounded-md p-3 leading-none no-underline outline-hidden transition-colors select-none"
                          >
                            <div className="space-y-1.5 transition-transform duration-300 group-hover:translate-x-1">
                              <div className="text-sm leading-none font-medium">
                                {item.title}
                              </div>
                              <p className="text-muted-foreground line-clamp-2 text-sm leading-snug">
                                {item.description}
                              </p>
                            </div>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </NavigationMenuContent>
                </NavigationMenuItem>
              ) : (
                <NavigationMenuItem key={link.label} className="">
                  <a
                    href={link.href}
                    className={cn(
                      "relative bg-transparent px-1.5 text-sm font-medium transition-opacity hover:opacity-75",
                      pathname === link.href && "text-muted-foreground",
                    )}
                  >
                    {link.label}
                  </a>
                </NavigationMenuItem>
              ),
            )}
          </NavigationMenuList>
        </NavigationMenu>

        <div className="flex items-center gap-2.5">
          {path && <LanguageSwitch lang={lang} path={path} />}
          <ThemeToggle />
          <a
            href={GITHUB_URL}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <SiGithub className="size-4" />
            <span className="sr-only">GitHub</span>
          </a>

          {/* Hamburger Menu Button (Mobile Only) */}
          <button
            className="text-muted-foreground relative flex size-8 lg:hidden"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <span className="sr-only">{say("nav.menu")}</span>
            <div className="absolute top-1/2 left-1/2 block w-[18px] -translate-x-1/2 -translate-y-1/2">
              <span
                aria-hidden="true"
                className={`absolute block h-0.5 w-full rounded-full bg-current transition duration-500 ease-in-out ${isMenuOpen ? "rotate-45" : "-translate-y-1.5"}`}
              ></span>
              <span
                aria-hidden="true"
                className={`absolute block h-0.5 w-full rounded-full bg-current transition duration-500 ease-in-out ${isMenuOpen ? "opacity-0" : ""}`}
              ></span>
              <span
                aria-hidden="true"
                className={`absolute block h-0.5 w-full rounded-full bg-current transition duration-500 ease-in-out ${isMenuOpen ? "-rotate-45" : "translate-y-1.5"}`}
              ></span>
            </div>
          </button>
        </div>
      </div>

      {/*  Mobile Menu Navigation */}
      <div
        className={cn(
          "bg-background fixed inset-x-0 top-[calc(100%+1rem)] flex flex-col rounded-2xl border p-6 transition-all duration-300 ease-in-out lg:hidden",
          isMenuOpen
            ? "visible translate-y-0 opacity-100"
            : "invisible -translate-y-4 opacity-0",
        )}
      >
        <nav className="divide-border flex flex-1 flex-col divide-y">
          {ITEMS.map((link) =>
            link.dropdownItems ? (
              <div key={link.label} className="py-4 first:pt-0 last:pb-0">
                <button
                  onClick={() =>
                    setOpenDropdown(
                      openDropdown === link.label ? null : link.label,
                    )
                  }
                  className="text-foreground flex w-full items-center justify-between text-base font-medium"
                >
                  {link.label}
                  <ChevronRight
                    className={cn(
                      "size-4 transition-transform duration-200",
                      openDropdown === link.label ? "rotate-90" : "",
                    )}
                  />
                </button>
                <div
                  className={cn(
                    "overflow-hidden transition-all duration-300",
                    openDropdown === link.label
                      ? "mt-4 max-h-[1000px] opacity-100"
                      : "max-h-0 opacity-0",
                  )}
                >
                  <div className="bg-muted/50 space-y-3 rounded-lg p-4">
                    {link.dropdownItems.map((item) => (
                      <a
                        key={item.title}
                        href={item.href}
                        className="hover:bg-accent group block rounded-md p-2 transition-colors"
                        onClick={() => {
                          setIsMenuOpen(false);
                          setOpenDropdown(null);
                        }}
                      >
                        <div className="transition-transform duration-200 group-hover:translate-x-1">
                          <div className="text-foreground font-medium">
                            {item.title}
                          </div>

                          <p className="text-muted-foreground mt-1 text-sm">
                            {item.description}
                          </p>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <a
                key={link.label}
                href={link.href}
                className={cn(
                  "text-foreground hover:text-foreground/80 py-4 text-base font-medium transition-colors first:pt-0 last:pb-0",
                  pathname === link.href && "text-muted-foreground",
                )}
                onClick={() => setIsMenuOpen(false)}
              >
                {link.label}
              </a>
            ),
          )}
        </nav>
      </div>
    </section>
  );
};
