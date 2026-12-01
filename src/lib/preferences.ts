export type ThemePreference = "light" | "dark" | "system";
export type ThemeAccent = "default" | "ocean" | "sunset" | "forest" | "midnight";
export type LanguagePreference = "en" | "es";

export const THEME_STORAGE_KEY = "app-theme";
export const THEME_ACCENT_STORAGE_KEY = "app-theme-accent";
export const LANGUAGE_STORAGE_KEY = "app-language";

export function normalizeThemePreference(value: string | null | undefined): ThemePreference {
  if (value === "light" || value === "dark" || value === "system") return value;
  return "system";
}

export function normalizeAccentTheme(value: string | null | undefined): ThemeAccent {
  if (value === "default" || value === "ocean" || value === "sunset" || value === "forest" || value === "midnight") {
    return value;
  }
  return "default";
}

export function normalizeLanguagePreference(value: string | null | undefined): LanguagePreference {
  if (value === "es") return "es";
  return "en";
}

export function getStoredThemePreference(): ThemePreference {
  if (typeof window === "undefined") return "system";
  return normalizeThemePreference(window.localStorage.getItem(THEME_STORAGE_KEY));
}

export function getStoredAccentTheme(): ThemeAccent {
  if (typeof window === "undefined") return "default";
  return normalizeAccentTheme(window.localStorage.getItem(THEME_ACCENT_STORAGE_KEY));
}

export function getStoredLanguagePreference(): LanguagePreference {
  if (typeof window === "undefined") return "en";
  return normalizeLanguagePreference(window.localStorage.getItem(LANGUAGE_STORAGE_KEY));
}

export function getResolvedThemePreference(themePreference: ThemePreference = "system"): "light" | "dark" {
  const normalized = normalizeThemePreference(themePreference);

  if (normalized === "light" || normalized === "dark") {
    return normalized;
  }

  if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  return "light";
}

export function setThemePreference(themePreference: ThemePreference): ThemePreference {
  const normalized = normalizeThemePreference(themePreference);

  if (typeof window !== "undefined") {
    window.localStorage.setItem(THEME_STORAGE_KEY, normalized);
  }

  applyThemePreference(normalized);
  return normalized;
}

export function setAccentTheme(accent: ThemeAccent): ThemeAccent {
  const normalized = normalizeAccentTheme(accent);

  if (typeof window !== "undefined") {
    window.localStorage.setItem(THEME_ACCENT_STORAGE_KEY, normalized);
  }

  applyAccentTheme(normalized);
  return normalized;
}

export function setLanguagePreference(languagePreference: LanguagePreference): LanguagePreference {
  const normalized = normalizeLanguagePreference(languagePreference);

  if (typeof window !== "undefined") {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, normalized);
  }

  applyLanguagePreference(normalized);
  return normalized;
}

export function applyThemePreference(themePreference: ThemePreference = "system") {
  if (typeof document === "undefined") return;

  const resolved = getResolvedThemePreference(themePreference);
  document.documentElement.classList.toggle("dark", resolved === "dark");
  document.documentElement.dataset.theme = resolved;
  document.documentElement.style.colorScheme = resolved;
}

export function applyAccentTheme(accentTheme: ThemeAccent = "default") {
  if (typeof document === "undefined") return;

  const normalized = normalizeAccentTheme(accentTheme);
  const themeClass = `theme-${normalized}`;

  document.documentElement.classList.forEach((className) => {
    if (className.startsWith("theme-")) {
      document.documentElement.classList.remove(className);
    }
  });

  document.documentElement.classList.add(themeClass);
  document.documentElement.dataset.accentTheme = normalized;
}

export function applyThemeSettings(themePreference: ThemePreference = "system", accentTheme: ThemeAccent = "default") {
  if (typeof document === "undefined") return;

  applyThemePreference(themePreference);
  applyAccentTheme(accentTheme);
}

export function applyLanguagePreference(languagePreference: LanguagePreference = "en") {
  if (typeof document === "undefined") return;

  const normalized = normalizeLanguagePreference(languagePreference);
  document.documentElement.lang = normalized;
  document.documentElement.dataset.language = normalized;
}
