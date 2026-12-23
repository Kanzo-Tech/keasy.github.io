import { describe, expect, it } from "vitest";

import { LOCALES, UI, localized } from "@/i18n/ui";

describe("i18n", () => {
  // The type already makes Spanish carry every English key; this catches an empty or untranslated
  // value, which the type cannot.
  it.each(LOCALES)("every key has words in %s", (locale) => {
    for (const [key, words] of Object.entries(UI[locale])) {
      expect(words.trim(), key).not.toBe("");
      if (
        locale !== "en" &&
        !key.startsWith("language.") &&
        !["nav.faq"].includes(key)
      )
        expect(words, `${key} is still English`).not.toBe(
          UI.en[key as keyof typeof UI.en],
        );
    }
  });

  it("keeps English where it was and puts Spanish under /es/", () => {
    expect(localized("/stories/housing/", "en")).toMatch(
      /\/stories\/housing\/$/,
    );
    expect(localized("/stories/housing/", "es")).toMatch(
      /\/es\/stories\/housing\/$/,
    );
    expect(localized("#faq", "es")).toBe("#faq");
  });
});
