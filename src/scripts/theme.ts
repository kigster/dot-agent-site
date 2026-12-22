/**
 * Light and dark themes. The choice is stored only when the visitor makes
 * one; until then the system preference decides. Browser objects are
 * parameters with browser defaults, so the logic runs in unit tests too.
 */
export type ThemeName = "light" | "dark";

export const THEME_STORAGE_KEY = "dota-gent-theme";

type MatchMedia = (query: string) => { matches: boolean };

export function systemTheme(matchMedia: MatchMedia): ThemeName {
  return matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

export function storedTheme(storage: Pick<Storage, "getItem">): ThemeName | null {
  const value = storage.getItem(THEME_STORAGE_KEY);
  return value === "light" || value === "dark" ? value : null;
}

export function currentTheme(
  root: HTMLElement = document.documentElement,
  matchMedia: MatchMedia = window.matchMedia.bind(window),
): ThemeName {
  const explicit = root.dataset.theme;
  if (explicit === "light" || explicit === "dark") return explicit;
  return systemTheme(matchMedia);
}

export function applyTheme(
  theme: ThemeName,
  remember: boolean,
  root: HTMLElement = document.documentElement,
  storage: Pick<Storage, "setItem"> = localStorage,
): void {
  root.dataset.theme = theme;
  if (remember) storage.setItem(THEME_STORAGE_KEY, theme);
  // The browser's own bars follow the choice too, not only the system preference.
  root.querySelectorAll<HTMLMetaElement>("[data-theme-color]").forEach((meta) => {
    meta.media = meta.dataset.themeColor === theme ? "all" : "not all";
  });
}
