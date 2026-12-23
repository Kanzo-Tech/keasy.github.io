// Ensure trailing slash so url("/foo") → "/base/foo" (not "/basefoo")
const BASE = import.meta.env.BASE_URL.replace(/\/?$/, "/");

/**
 * Resolves a path relative to the configured base URL.
 * The site is served from its domain's root today (base = "/"); under a base, such as
 * "/keasy.github.io/" before it had a domain, every path follows.
 *
 * @example
 *   url("/privacy")            → "/privacy" (under "/docs/": "/docs/privacy")
 *   url("/logos/think-it.svg") → "/logos/think-it.svg"
 *   url("#faq")                → "#faq"
 *   url("https://example.com") → "https://example.com"
 */
export function url(path: string): string {
  if (!path.startsWith("/")) return path;
  return `${BASE}${path.slice(1)}`;
}
