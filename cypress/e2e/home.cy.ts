import { commandPages } from "../../src/data/commands";
import { socialCardPath } from "../../src/data/seo";
import { promises, site } from "../../src/data/site";
import { skillSources, skillSourcesLabel } from "../../src/data/stacks";

describe("what the pages show", () => {
  beforeEach(() => cy.visitInTheme("/", "dark"));

  it("says what dota does and how to install it", () => {
    cy.get("h1").should(
      "contain.text",
      "Your coding agents. Exactly how you like them. Everywhere.",
    );
    cy.get(".get code").should("be.visible").and("have.text", site.installCommand);
    cy.get(".get .copy-button").should("be.visible");
    cy.contains("Under construction").should("not.exist");
  });

  it("makes its promises, and leads to the installation guide", () => {
    for (const { title } of promises) cy.contains("main h2", title).should("be.visible");
    cy.contains("main a", "Installation guide").should("have.attr", "href", "/install");
  });

  it("scrolls through the sources of the shipped configurations, each said once", () => {
    cy.contains(".ticker h2", skillSourcesLabel).should("be.visible");
    cy.get(".ticker ul").should("have.length", 2);
    cy.get(".ticker ul:not([aria-hidden]) a")
      .should("have.length", skillSources.length)
      .first()
      .should("have.attr", "href", `https://github.com/${skillSources[0].repository}`);
    // The copy that closes the loop: a pointer can use its links, the keyboard passes them by.
    cy.get(".ticker ul[aria-hidden] a")
      .should("have.length", skillSources.length)
      .each(([link]) => {
        expect(link.tabIndex).to.equal(-1);
        expect(link.closest("[inert]")).to.equal(null);
      });
  });

  it("moves the line of sources by itself, until it is paused", () => {
    const line = "[data-ticker-line]";
    const at = () => cy.get(line).then(([element]) => element.scrollLeft);
    at().then((before) => {
      cy.get(line).should(([element]) => expect(element.scrollLeft).to.be.greaterThan(before + 20));
    });
    cy.get("[data-ticker-pause]").click().should("have.attr", "aria-pressed", "true");
    at().then((before) => {
      cy.wait(600);
      at().should("equal", before);
    });
  });

  it("follows a slow hand while the line of sources is paused", () => {
    cy.get("[data-ticker-pause]").click();
    cy.get("[data-ticker-line]").then(([line]) => {
      const before = line.scrollLeft;
      const nudge = (left: number): Promise<void> | void => {
        if (left === 0) return;
        line.scrollLeft += 1;
        return new Promise(requestAnimationFrame).then(() => nudge(left - 1));
      };
      cy.wrap(null)
        .then(() => nudge(40))
        .then(() => expect(line.scrollLeft).to.be.closeTo(before + 40, 1));
    });
  });

  it("holds the line of sources for as long as a finger is on it", () => {
    const line = "[data-ticker-line]";
    cy.get(line).trigger("touchstart");
    cy.wait(100);
    cy.get(line).then(([element]) => {
      const before = element.scrollLeft;
      cy.wait(3200).then(() => expect(element.scrollLeft).to.equal(before));
      cy.get(line).trigger("touchend");
      cy.get(line).should(() => expect(element.scrollLeft).to.be.greaterThan(before + 20));
    });
  });

  it("starts the line of sources over without a gap", () => {
    // Paused, since a moving line goes on from where it was.
    cy.get("[data-ticker-pause]").click();
    cy.get("[data-ticker-line]").then(([line]) => {
      const [first, again] = line.querySelectorAll("ul");
      const round = again.offsetLeft - first.offsetLeft;
      line.scrollLeft = round - 60;
      cy.wait(200).then(() => expect(line.scrollLeft).to.be.closeTo(round - 60, 1));
      cy.get("[data-ticker-pause]").click();
      cy.wrap(null).should(() => expect(line.scrollLeft).to.be.lessThan(round / 2));
      // The same names stand where the first copy starts and where the second does.
      expect(again.textContent).to.equal(first.textContent);
    });
  });

  it("shows every source link that has the focus, whole", () => {
    cy.get(".ticker ul:not([aria-hidden]) a").each(([link]) => {
      cy.wrap(link).focus();
      cy.wrap(link).should(() => {
        const shown = link.closest("[data-ticker-line]")!.getBoundingClientRect();
        const box = link.getBoundingClientRect();
        expect(box.left, link.textContent!.trim()).to.be.at.least(shown.left);
        expect(box.right, link.textContent!.trim()).to.be.at.most(shown.right);
      });
    });
  });

  it("leaves the line of sources still under reduced motion, to scroll by hand", () => {
    cy.visitInTheme("/", "dark", { reducedMotion: true });
    cy.get("[data-ticker-pause]").should("not.be.visible");
    cy.get(".ticker ul[aria-hidden]").should("not.be.visible");
    cy.get("[data-ticker-line]").should("have.css", "scrollbar-width", "thin");
    cy.wait(500);
    cy.get("[data-ticker-line]").should(([line]) => {
      expect(line.scrollLeft).to.equal(0);
      expect(line.scrollWidth).to.be.greaterThan(line.clientWidth);
    });
  });

  for (const width of [360, 375, 768, 920, 1024, 1440]) {
    it(`keeps each machine command on one line at ${width}px`, () => {
      cy.viewport(width, 900);
      cy.visitInTheme("/machines", "dark");
      cy.document().then((doc) => doc.fonts.ready);
      cy.get(".machine__prompt")
        .should("have.length", 3)
        .each(($prompt) => {
          const prompt = $prompt[0];
          expect(prompt.scrollWidth).to.be.at.most(prompt.clientWidth);
          expect(prompt.querySelectorAll("code")).to.have.length(3);
          for (const line of prompt.querySelectorAll("code")) {
            expect(line.offsetHeight).to.be.at.most(
              Math.ceil(parseFloat(getComputedStyle(line).lineHeight)),
            );
          }
        });
    });
  }

  for (const width of [920, 1280, 1440]) {
    it(`fits the profile path and groups the install stages at ${width}px`, () => {
      cy.viewport(width, 900);
      cy.visitInTheme("/install-steps", "dark");
      cy.document().then((doc) => doc.fonts.ready);
      cy.get(".pipeline__stage").should(($stages) => {
        const [profile, first, second, third, links] = $stages
          .toArray()
          .map((stage) => stage.getBoundingClientRect());
        expect(profile.top).to.equal(links.top);
        expect(profile.width).to.be.greaterThan(first.width);
        expect(first.top).to.be.greaterThan(profile.bottom);
        expect(first.top).to.equal(second.top).and.equal(third.top);
        const path = $stages[0].querySelector(".pipeline__place code")!;
        expect(path.getClientRects()).to.have.length(1);
        expect(path.getBoundingClientRect().right).to.be.lessThan(profile.right);
      });
    });
  }

  it("links each instruction file to one AGENTS.md", () => {
    cy.visitInTheme("/instructions", "dark");
    cy.get(".links__source").should(($files) => {
      expect($files.length).to.equal(7);
      expect(Cypress.$(".links__wire").length).to.equal($files.length);
    });
    cy.get(".links__wires").should(($wires) => {
      const files = Cypress.$(".links__sources")[0].getBoundingClientRect();
      expect($wires[0].getBoundingClientRect().height).to.be.closeTo(files.height, 1);
    });
    cy.get(".links__target").should("contain.text", "~/.agents/AGENTS.md");
    cy.get(".links__profile").should("contain.text", "~/.config/dot-agent/profile");
    cy.get(".links__merge").should("be.visible").and("have.text", "merge");
  });

  it("copies commands without their comments", () => {
    cy.visitInTheme("/install", "dark");
    cy.window().then((window) => {
      cy.stub(window.navigator.clipboard, "writeText").as("writeText").resolves();
    });
    cy.get("main .copy-button").first().click();
    cy.get("@writeText").should(
      "have.been.calledWith",
      "gem install dot-agent\ndota local generate my-agents\ndota configure\ndota install --dry-run\ndota install",
    );
    cy.get("main .copy-button").first().should("contain.text", "Copied");
  });

  Object.entries(commandPages).forEach(([path, groups]) => {
    it(`lists the commands of ${path}`, () => {
      cy.visitInTheme(path, "dark");
      cy.get("main table").should("have.length", groups.length);
      cy.get("main tbody [scope='row']").should(
        "have.length",
        groups.flatMap(({ commands }) => commands).length,
      );
    });
  });

  it("serves social preview metadata", () => {
    cy.get('meta[property="og:image"]').should(
      "have.attr",
      "content",
      `${site.url}${socialCardPath}`,
    );
    cy.request(socialCardPath).its("headers.content-type").should("eq", "image/png");
  });
});
