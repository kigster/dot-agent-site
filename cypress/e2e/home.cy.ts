describe("the home page", () => {
  beforeEach(() => cy.visitInTheme("/", "dark"));

  it("says what dota does and how to install it", () => {
    cy.get("h1").should(
      "contain.text",
      "Your coding agents. Exactly how you like them. Everywhere.",
    );
    cy.get(".hero").should("contain.text", "gem install dot-agent");
    cy.contains("Under construction").should("not.exist");
  });

  it("explores the setup without running commands", () => {
    cy.get(".stage:visible").should("contain.text", "dota generate");
    cy.get(".step label").last().click();
    cy.get(".stage:visible").should("contain.text", "dota checkout");
    cy.get(".step input").last().focus();
    cy.press(Cypress.Keyboard.Keys.LEFT);
    cy.get(".stage:visible").should("contain.text", "dota install");
  });

  it("has a section for each navigation link", () => {
    cy.get(".site-header nav a[href^='#']").each((link) => {
      cy.get(link.attr("href") as string).should("exist");
    });
  });

  it("links each of the six instruction files to one AGENTS.md", () => {
    cy.get(".links__source").should("have.length", 6);
    cy.get(".links__wire").should("have.length", 6);
    cy.get(".links__target").should("contain.text", "~/.agents/AGENTS.md");
    cy.get(".links__profile").should("contain.text", "~/.config/dot-agent/profile");
    cy.get(".links__merge").should("be.visible").and("have.text", "merge");
  });

  it("copies commands without their comments", () => {
    cy.window().then((window) => {
      cy.stub(window.navigator.clipboard, "writeText").as("writeText").resolves();
    });
    cy.get("#get-started .copy-button").first().click();
    cy.get("@writeText").should(
      "have.been.calledWith",
      "gem install dot-agent\ndota generate my-dot-agent-config\ndota configure --with vscode\ndota install --dry-run\ndota install",
    );
    cy.get("#get-started .copy-button").first().should("contain.text", "Copied");
  });

  it("serves social preview metadata", () => {
    cy.get('meta[property="og:image"]').should(
      "have.attr",
      "content",
      "https://dota.gent/og/index.png",
    );
    cy.request("/og/index.png").its("headers.content-type").should("eq", "image/png");
  });
});
