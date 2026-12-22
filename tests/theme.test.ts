import { describe, expect, test } from "bun:test";
import {
  applyTheme,
  currentTheme,
  storedTheme,
  systemTheme,
  THEME_STORAGE_KEY,
} from "../src/scripts/theme";

const media = (light: boolean) => () => ({ matches: light });
const storage = (value: string | null) => ({
  getItem: (key: string) => (key === THEME_STORAGE_KEY ? value : null),
});

describe("systemTheme", () => {
  test("follows prefers-color-scheme", () => {
    expect(systemTheme(media(true))).toBe("light");
    expect(systemTheme(media(false))).toBe("dark");
  });
});

describe("storedTheme", () => {
  test("returns a stored light or dark choice", () => {
    expect(storedTheme(storage("light"))).toBe("light");
    expect(storedTheme(storage("dark"))).toBe("dark");
  });

  test("ignores anything else", () => {
    expect(storedTheme(storage(null))).toBeNull();
    expect(storedTheme(storage("sepia"))).toBeNull();
  });
});

describe("currentTheme and applyTheme", () => {
  const fakeRoot = () =>
    ({
      dataset: {} as Record<string, string>,
      querySelectorAll: () => metas,
    }) as unknown as HTMLElement;
  const metas = ["dark", "light"].map((themeColor) => ({ media: "", dataset: { themeColor } }));

  test("an explicit data-theme wins over the system", () => {
    const root = fakeRoot();
    root.dataset.theme = "light";
    expect(currentTheme(root, media(false))).toBe("light");
  });

  test("without data-theme, the system decides", () => {
    expect(currentTheme(fakeRoot(), media(false))).toBe("dark");
  });

  test("applyTheme sets data-theme and stores the choice only when asked", () => {
    const root = fakeRoot();
    const saved: Record<string, string> = {};
    const storage = { setItem: (key: string, value: string) => void (saved[key] = value) };

    applyTheme("light", false, root, storage);
    expect(root.dataset.theme).toBe("light");
    expect(saved).toEqual({});

    applyTheme("dark", true, root, storage);
    expect(root.dataset.theme).toBe("dark");
    expect(saved[THEME_STORAGE_KEY]).toBe("dark");
  });

  test("applyTheme picks the browser colour of the chosen theme", () => {
    applyTheme("light", false, fakeRoot(), { setItem: () => undefined });
    expect(metas.map(({ media }) => media)).toEqual(["not all", "all"]);
  });
});
