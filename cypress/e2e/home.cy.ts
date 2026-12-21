describe("the home page", () => {
  beforeEach(() => cy.visitInTheme("/", "dark"));

  it("says what dota does and how to install it", () => {
    cy.get("h1").should(
      "contain.text",
      "Your coding agents, skills, plugins, tools. Exactly how you like them. Everywhere.",
    );
    cy.get(".hero").should("contain.text", "gem install dot-agent");
    cy.get(".hero__status").should("contain.text", "Under construction");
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
