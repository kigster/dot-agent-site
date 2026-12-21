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

  it("shows every diagram in its final state when motion is reduced", () => {
    cy.visitInTheme("/", "dark", { reducedMotion: true });
    cy.get("[data-replay]").should("not.be.visible");
    cy.get(".machine[data-state='done']").should("have.length", 3);
    cy.get(".pipeline__stage[data-state='waiting']").should("not.exist");
  });
});
