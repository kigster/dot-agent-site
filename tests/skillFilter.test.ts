import { describe, expect, test } from "bun:test";
import {
  filterSkills,
  matchingAlternative,
  regexParts,
  regexPieces,
  rubyRegexToJs,
} from "../src/lib/skillFilter";
import { filterDemos } from "../src/data/filterDemos";

const googleInclude = "/\\A(bigquery-|dbt-|cloud-databases-onboarding\\z)/";

describe("rubyRegexToJs", () => {
  test("turns \\A and \\z into ^ and $", () => {
    expect(rubyRegexToJs("/\\A(rspec|activerecord)\\z/").source).toBe("^(rspec|activerecord)$");
  });

  test("turns \\Z into $ too", () => {
    expect(rubyRegexToJs("/\\Afoo\\Z/").source).toBe("^foo$");
  });

  test("keeps trailing flags out of the pattern", () => {
    expect(rubyRegexToJs("/\\Arspec/i").source).toBe("^rspec");
  });

  test("rejects a string that is not a /regex/ literal", () => {
    expect(() => rubyRegexToJs("rspec")).toThrow(/regex/);
  });
});

describe("regexPieces", () => {
  const texts = (literal: string) =>
    regexPieces(regexParts(literal)).map((piece) => piece.map(({ text }) => text).join(""));

  test("leaves no mark of the pattern alone at the start or the end of a line", () => {
    expect(texts(googleInclude)).toEqual([
      "/\\A(bigquery-",
      "|dbt-",
      "|cloud-databases-onboarding\\z)/",
    ]);
  });

  test("keeps a pattern without alternatives whole", () => {
    expect(texts("/\\Apython-conventions\\z/")).toEqual(["/\\Apython-conventions\\z/"]);
  });
});

describe("regexParts", () => {
  test("splits a grouped literal into prefix, alternatives and suffix", () => {
    expect(regexParts("/\\A(rspec|activerecord)\\z/")).toEqual([
      { text: "/\\A(", alternativeIndex: null },
      { text: "rspec", alternativeIndex: 0 },
      { text: "|", alternativeIndex: null },
      { text: "activerecord", alternativeIndex: 1 },
      { text: ")\\z/", alternativeIndex: null },
    ]);
  });

  test("treats a literal without a group as one alternative", () => {
    expect(regexParts("/\\Apython-conventions\\z/")).toEqual([
      { text: "/\\Apython-conventions\\z/", alternativeIndex: 0 },
    ]);
  });
});

describe("matchingAlternative", () => {
  test("finds the prefix alternative a name starts with", () => {
    expect(matchingAlternative(googleInclude, "dbt-model-review")).toBe(1);
  });

  test("honours \\z inside an alternative", () => {
    expect(matchingAlternative(googleInclude, "cloud-databases-onboarding")).toBe(2);
    expect(matchingAlternative(googleInclude, "cloud-databases-onboarding-legacy")).toBe(-1);
  });

  test("matches an ungrouped literal as alternative 0", () => {
    expect(matchingAlternative("/\\Apython-conventions\\z/", "python-conventions")).toBe(0);
  });

  test("does not anchor a literal that has no \\A", () => {
    expect(matchingAlternative("/(conventions)/", "ruby-conventions")).toBe(0);
  });
});

describe("filterSkills", () => {
  test("include keeps only names that match", () => {
    const outcomes = filterSkills(["rspec", "rspec-rails", "activerecord"], {
      include: "/\\A(rspec|activerecord)\\z/",
    });
    expect(outcomes.map((outcome) => outcome.kept)).toEqual([true, false, true]);
    expect(outcomes[1].reason).toBe("not-included");
    expect(outcomes[2]).toMatchObject({ reason: "included", alternativeIndex: 1 });
  });

  test("exclude drops names that match and keeps the rest", () => {
    const outcomes = filterSkills(["ruby-conventions", "python-conventions"], {
      exclude: "/\\Apython-conventions\\z/",
    });
    expect(outcomes[0]).toMatchObject({ kept: true, reason: "kept-by-default" });
    expect(outcomes[1]).toMatchObject({ kept: false, reason: "excluded", alternativeIndex: 0 });
  });

  test("with both filters, a name must be included and not excluded", () => {
    const outcomes = filterSkills(["rspec", "rspec-legacy"], {
      include: "/\\Arspec/",
      exclude: "/legacy/",
    });
    expect(outcomes.map((outcome) => outcome.reason)).toEqual(["included", "excluded"]);
  });

  test("with no filters, everything is kept", () => {
    expect(filterSkills(["a", "b"], {}).every((outcome) => outcome.kept)).toBe(true);
  });
});

describe("filterDemos", () => {
  test("covers the three sources of the configuration extract", () => {
    expect(filterDemos.map((demo) => demo.id)).toEqual([
      "google-cloud-data",
      "ruby-marketplace",
      "bundled",
    ]);
  });

  test("each demo keeps some names and drops some, so the animation shows both", () => {
    for (const demo of filterDemos) {
      expect(demo.outcomes.some((outcome) => outcome.kept)).toBe(true);
      expect(demo.outcomes.some((outcome) => !outcome.kept)).toBe(true);
    }
  });
});
