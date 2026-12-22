const sections = [
  "#drift",
  "#configuration",
  "#starting-points",
  "#install-steps",
  "#get-started",
  "#lifecycle",
  "#hooks",
  "#commands",
];

describe("themes", () => {
  it("toggles between dark and light and remembers the choice", () => {
    cy.visitInTheme("/", "dark");
    cy.get("html").should("have.attr", "data-theme", "dark");
    cy.get("body").should("have.css", "background-color", "rgb(23, 23, 20)");
    cy.get("[data-theme-toggle]").click();
    cy.get("html").should("have.attr", "data-theme", "light");
    cy.get("[data-theme-color='light']").should("have.attr", "media", "all");
    cy.get("[data-theme-color='dark']").should("have.attr", "media", "not all");
    cy.get("body").should("have.css", "background-color", "rgb(255, 232, 214)");
    cy.reload();
    cy.get("html").should("have.attr", "data-theme", "light");
    cy.get("[data-theme-color='light']").should("have.attr", "media", "all");
  });

  (["dark", "light"] as const).forEach((theme) => {
    it(`passes axe in the ${theme} theme`, () => {
      cy.visitInTheme("/", theme, { reducedMotion: true });
      // The hero fades in with CSS, which the stub does not reach; half faded, its
      // text has too little contrast. The scroll-driven animations never finish.
      cy.document().should((document) => {
        const entrances = document
          .getAnimations()
          .filter(({ timeline }) => timeline === document.timeline);
        expect(entrances.filter(({ playState }) => playState === "running")).to.have.length(0);
      });
      cy.injectAxe();
      cy.checkA11y(
        undefined,
        { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa"] } },
        (violations) => cy.task("logViolations", violations),
      );
    });
  });

  for (const width of [360, 375]) {
    it(`keeps every section readable at ${width}px without sideways scrolling`, () => {
      cy.viewport(width, 812);
      cy.visitInTheme("/", "light");
      sections.forEach((section) => cy.get(section).should("be.visible"));
      cy.document().then((document) => {
        expect(document.documentElement.scrollWidth).to.be.at.most(width);
      });
    });
  }
});

describe("the 404 page", () => {
  it("explains the missing page and links home", () => {
    cy.visit("/no-such-page", { failOnStatusCode: false });
    cy.get("h1").should("contain.text", "No such file or directory");
    cy.contains("a", "Go to the dota.gent home page").should("have.attr", "href", "/");
  });
});
