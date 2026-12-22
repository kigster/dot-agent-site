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

describe("the 404 page", () => {
  it("explains the missing page and links home", () => {
    cy.visit("/no-such-page", { failOnStatusCode: false });
    cy.get("h1").should("contain.text", "No such file or directory");
    cy.contains("a", "Go to the dota.gent home page").should("have.attr", "href", "/");
  });
});
