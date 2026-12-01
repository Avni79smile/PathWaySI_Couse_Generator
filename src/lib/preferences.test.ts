import { describe, expect, it } from "vitest";
import { normalizeAccentTheme, normalizeLanguagePreference, normalizeThemePreference } from "./preferences";

describe("user preferences", () => {
  it("accepts the supported theme values and falls back safely", () => {
    expect(normalizeThemePreference("light")).toBe("light");
    expect(normalizeThemePreference("dark")).toBe("dark");
    expect(normalizeThemePreference("system")).toBe("system");
    expect(normalizeThemePreference("banana")).toBe("system");
  });

  it("accepts the supported accent colors and falls back safely", () => {
    expect(normalizeAccentTheme("default")).toBe("default");
    expect(normalizeAccentTheme("ocean")).toBe("ocean");
    expect(normalizeAccentTheme("sunset")).toBe("sunset");
    expect(normalizeAccentTheme("purple")).toBe("default");
  });

  it("accepts the supported language values and falls back safely", () => {
    expect(normalizeLanguagePreference("en")).toBe("en");
    expect(normalizeLanguagePreference("es")).toBe("es");
    expect(normalizeLanguagePreference("fr")).toBe("en");
  });
});
