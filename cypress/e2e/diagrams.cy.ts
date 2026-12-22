import { lifecycle } from "../../src/data/lifecycle";

const cards = lifecycle.cards.length;

describe("the animated diagrams", () => {
  beforeEach(() => cy.visitInTheme("/", "dark"));

  it("runs every name through the filter and installs only the matches", () => {
    cy.get("[data-filter-diagram]").scrollIntoView();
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
    cy.get("[data-pipeline-diagram]").scrollIntoView();
    cy.get(".pipeline__stage[data-stage='4']", { timeout: 20000 }).should(
      "have.attr",
      "data-state",
      "done",
    );
    cy.get("[data-install-step][data-active]").should("not.exist");
  });

  it("installs the profile on every machine, and replays on request", () => {
    cy.get("[data-machines-diagram]").scrollIntoView();
    cy.get(".machine[data-state='done']", { timeout: 20000 }).should("have.length", 3);
    cy.get("[data-machines-diagram] [data-replay]").click();
    cy.get(".machine[data-state='done']").should("have.length.lessThan", 3);
    cy.get(".machine[data-state='done']", { timeout: 20000 }).should("have.length", 3);
  });

  it("plays the lifecycle from the first machine to the last", () => {
    cy.get(".lifecycle__card[data-state='waiting']").should("have.length", cards);
    cy.get("[data-lifecycle-diagram]").scrollIntoView();
    cy.get(".lifecycle__card[data-state='done']", { timeout: 30000 }).should("have.length", cards);
    cy.get(".lifecycle__steps li").each((step) => {
      cy.wrap(step).should("have.css", "opacity", "1");
    });
    cy.get("[data-lifecycle-diagram] [data-replay]").click();
    cy.get(".lifecycle__card[data-state='done']").should("have.length.lessThan", cards);
  });

  it("plays figures taller than a phone held sideways", () => {
    cy.viewport(667, 375);
    for (const figure of ["machines", "lifecycle"]) {
      cy.get(`[data-${figure}-diagram]`).scrollIntoView();
      cy.get(`[data-${figure}-diagram] [data-state='waiting']`, { timeout: 30000 }).should(
        "not.exist",
      );
    }
  });

  for (const [width, wires] of [
    [360, 2],
    [375, 2],
    [768, 2],
    [1100, 4],
    [1440, 4],
  ]) {
    it(`draws ${wires} lifecycle wires and fits every command at ${width}px`, () => {
      cy.viewport(width, 900);
      // A horizontal wire has no height, which `:visible` takes for hidden.
      cy.get(".lifecycle__wire")
        .filter((_index, wire) => getComputedStyle(wire).display !== "none")
        .should("have.length", wires);
      cy.get(".lifecycle__command").each(($command) => {
        const range = document.createRange();
        range.selectNodeContents($command[0]);
        const rows = new Set([...range.getClientRects()].map((rect) => Math.round(rect.top)));
        expect(rows.size).to.equal($command[0].textContent!.split("\n").length);
      });
    });
  }

  it("never scrolls sideways when the window narrows after a play", () => {
    cy.get("[data-pipeline-diagram]").scrollIntoView();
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

  it("shows every diagram in its final state when motion is reduced", () => {
    cy.visitInTheme("/", "dark", { reducedMotion: true });
    cy.get("[data-replay]").should("not.be.visible");
    cy.get(".machine[data-state='done']").should("have.length", 3);
    cy.get(".pipeline__stage[data-state='waiting']").should("not.exist");
    cy.get(".lifecycle__card[data-state='done']").should("have.length", cards);
  });
});
