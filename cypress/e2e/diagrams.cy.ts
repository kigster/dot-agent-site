/** The drawings of the lifecycle, and the cards on each. */
const drawings = [
  { path: "/lifecycle", places: ["first", "next"] },
  { path: "/everyday", places: ["sources", "configuration", "pull"] },
];

describe("the animated diagrams", () => {
  it("runs every name through the filter and installs only the matches", () => {
    cy.visitInTheme("/skills", "dark");
    cy.get("#filter-panel-google-cloud-data .filter__candidates .filter__chip:last-child", {
      timeout: 25000,
    }).should("have.attr", "data-state", "dropped");
    cy.get("#filter-panel-google-cloud-data .filter__candidates [data-state='kept']").should(
      "have.length",
      3,
    );
    cy.get("#filter-panel-google-cloud-data .filter__installed .filter__chip").each((chip) => {
      cy.wrap(chip).should("have.css", "opacity", "1");
    });
    cy.contains(".filter__chip[data-state='dropped']", "cloud-databases-onboarding-legacy");
  });

  it("switches sources with tabs and the arrow keys", () => {
    cy.visitInTheme("/skills", "dark");
    cy.get("#filter-tab-ruby-marketplace").click();
    cy.get("#filter-panel-ruby-marketplace").should("be.visible");
    cy.get("#filter-panel-google-cloud-data").should("not.be.visible");
    cy.get("#filter-tab-ruby-marketplace").trigger("keydown", { key: "ArrowRight" });
    cy.get("#filter-tab-bundled").should("have.attr", "aria-selected", "true").and("have.focus");
    cy.contains("#filter-panel-bundled .filter__chip[data-state='dropped']", "python-conventions", {
      timeout: 20000,
    });
  });

  it("plays the install pipeline through all four steps", () => {
    cy.visitInTheme("/install-steps", "dark");
    cy.get(".pipeline__stage[data-stage='4']", { timeout: 20000 }).should(
      "have.attr",
      "data-state",
      "done",
    );
  });

  it("installs the profile on every machine, and replays on request", () => {
    cy.visitInTheme("/machines", "dark");
    cy.get(".machine[data-state='done']", { timeout: 20000 }).should("have.length", 3);
    cy.get("[data-machines-diagram] [data-replay]").click();
    cy.get(".machine[data-state='done']").should("have.length.lessThan", 3);
    cy.get(".machine[data-state='done']", { timeout: 20000 }).should("have.length", 3);
  });

  drawings.forEach(({ path, places }) => {
    it(`plays ${path} from its first card to its last, and again on request`, () => {
      cy.visitInTheme(path, "dark");
      cy.get(".lifecycle__card[data-state='done']", { timeout: 30000 }).should(
        "have.length",
        places.length,
      );
      cy.get(".lifecycle__steps li").each((step) => {
        cy.wrap(step).should("have.css", "opacity", "1");
      });
      cy.get("[data-lifecycle-diagram] [data-replay]").click();
      cy.get(".lifecycle__card[data-state='done']").should("have.length.lessThan", places.length);
    });

    for (const width of [360, 768, 1280, 1440]) {
      it(`draws both wires of ${path} and fits every command at ${width}px`, () => {
        cy.viewport(width, 900);
        cy.visitInTheme(path, "dark");
        cy.document().its("fonts.status").should("eq", "loaded");
        cy.get(".lifecycle__wire").should("have.length", 2);
        cy.get(".lifecycle__command").each(($command) => {
          const range = document.createRange();
          range.selectNodeContents($command[0]);
          const rows = new Set([...range.getClientRects()].map((rect) => Math.round(rect.top)));
          expect(rows.size).to.equal($command[0].textContent!.split("\n").length);
        });
      });
    }
  });

  it("plays figures taller than a phone held sideways", () => {
    cy.viewport(667, 375);
    for (const [path, figure] of [
      ["/machines", "machines"],
      ["/everyday", "lifecycle"],
    ]) {
      cy.visitInTheme(path, "dark");
      cy.get(`[data-${figure}-diagram]`).scrollIntoView();
      cy.get(`[data-${figure}-diagram] [data-state='waiting']`, { timeout: 30000 }).should(
        "not.exist",
      );
    }
  });

  it("never scrolls sideways when the window narrows after a play", () => {
    cy.visitInTheme("/install-steps", "dark");
    cy.get(".pipeline__stage[data-stage='4']", { timeout: 20000 }).should(
      "have.attr",
      "data-state",
      "done",
    );
    cy.get("[data-pipeline-diagram]").should("not.have.attr", "data-playing");
    cy.viewport(360, 900);
    cy.document().should((document) => {
      expect(document.documentElement.scrollWidth).to.be.at.most(360);
    });
  });

  for (const path of ["/skills", "/machines", "/install-steps", "/lifecycle", "/everyday"]) {
    it(`shows ${path} in its final state when motion is reduced`, () => {
      cy.visitInTheme(path, "dark", { reducedMotion: true });
      cy.get("[data-replay]").should("not.be.visible");
      cy.get("[data-state='waiting'], [data-state='pending']").should("not.exist");
    });
  }
});
