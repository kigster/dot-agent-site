import { pages } from "../../src/data/pages";

describe("themes", () => {
  it("toggles between dark and light and remembers the choice", () => {
    cy.visitInTheme("/", "dark");
    cy.get("html").should("have.attr", "data-theme", "dark");
    cy.get("html").should("have.css", "background-color", "rgb(23, 23, 20)");
    cy.get("[data-theme-toggle]").click();
    cy.get("html").should("have.attr", "data-theme", "light");
    cy.get("[data-theme-color='light']").should("have.attr", "media", "all");
    cy.get("[data-theme-color='dark']").should("have.attr", "media", "not all");
    cy.get("html").should("have.css", "background-color", "rgb(255, 232, 214)");
    cy.reload();
    cy.get("html").should("have.attr", "data-theme", "light");
    cy.get("[data-theme-color='light']").should("have.attr", "media", "all");
  });

  pages.forEach(({ path }) => {
    it(`${path} passes axe in both themes`, () => {
      (["dark", "light"] as const).forEach((theme) => {
        cy.visitInTheme(path, theme, { reducedMotion: true });
        cy.injectAxe();
        cy.checkA11y(
          undefined,
          { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag22aa"] } },
          (violations) => cy.task("logViolations", violations),
        );
      });
    });
  });
});

describe("the ground of every page", () => {
  /** How much of the sky changed within a second; reading it back may round a value by one. */
  const changes = ([canvas]: JQuery<HTMLElement>) => {
    const sky = canvas as HTMLCanvasElement;
    const pixels = () =>
      sky.getContext("2d")!.getImageData(0, 0, sky.width, sky.height).data.slice();
    const before = pixels();
    expect(before.some(Boolean), "stars").to.equal(true);
    return cy.wait(1000).then(() => {
      const after = pixels();
      return before.reduce((sum, value, i) => sum + Number(Math.abs(value - after[i]) > 8), 0);
    });
  };

  for (const path of ["/", "/skills"]) {
    it(`is a flight through faint stars behind ${path}, out of everyone's way`, () => {
      cy.visitInTheme(path, "dark");
      cy.get(".cosmos")
        .should("have.attr", "aria-hidden", "true")
        .and("have.css", "pointer-events", "none")
        .and("have.css", "z-index", "-1");
      cy.get("[data-cosmos]")
        .should("have.css", "opacity", "0.35")
        .then(changes)
        .should("be.greaterThan", 0);
    });
  }

  it("stands still for those who like less motion", () => {
    cy.visitInTheme("/", "dark", { reducedMotion: true });
    cy.get("[data-cosmos]").then(changes).should("equal", 0);
  });
});

describe("the 404 page", () => {
  it("explains the missing page and links home", () => {
    cy.visit("/no-such-page", { failOnStatusCode: false });
    cy.get("h1").should("contain.text", "No such file or directory");
    cy.contains("a", "Go to the dota.gent home page").should("have.attr", "href", "/");
  });
});
