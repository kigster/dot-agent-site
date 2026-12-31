import { agentFolders, filmTranscript } from "../../src/data/film";

const folders = Object.keys(agentFolders);

/** Every page with a diagram. */
const diagrams = [
  { path: "/", figure: "film" },
  { path: "/skills", figure: "filter" },
  { path: "/instructions", figure: "links" },
  { path: "/install-steps", figure: "pipeline" },
  { path: "/machines", figure: "machines" },
  { path: "/lifecycle", figure: "lifecycle" },
  { path: "/everyday", figure: "lifecycle" },
];

/** Text in the figure that a visitor cannot see: transparent, covered or waiting. */
const unseen = (figure: HTMLElement) =>
  [...figure.querySelectorAll<HTMLElement>("*")]
    .filter((element) => element.textContent!.trim() && element.checkVisibility())
    .filter((element) => {
      const { opacity, clipPath } = getComputedStyle(element);
      const waits = element.closest("[data-state='waiting'], [data-state='pending']");
      return (
        opacity !== "1" || (clipPath !== "none" && !element.closest(".visually-hidden")) || waits
      );
    })
    .map((element) => element.outerHTML.slice(0, 80));

/**
 * Notes the parts of the film that were really there during its play: each
 * screen, each line on it, each place and each arrow, by a name of its own.
 */
const watch = (figure: HTMLElement, seen: Set<string>) => {
  const parts = partsOfFilm(figure);
  const look = () => {
    if (!figure.dataset.playing) return;
    for (const [name, part] of parts) {
      const { opacity, clipPath } = getComputedStyle(part);
      // Nothing is cut off its box; an arrow leaves room around it, for its label.
      const cuts = clipPath.match(/-?[\d.]+/g) ?? [];
      const whole = clipPath === "none" || cuts.every((cut) => Number(cut) <= 0);
      if (part.checkVisibility() && Number(opacity) > 0.99 && whole) seen.add(name);
    }
    requestAnimationFrame(look);
  };
  look();
};

const partsOfFilm = (figure: HTMLElement) =>
  new Map(
    [
      ...figure.querySelectorAll<HTMLElement>(
        "[data-node], [data-arrow], .scene:not([data-scene='rest']) .line",
      ),
    ].map((part, index) => {
      const { node, arrow } = part.dataset;
      const name = node ? `place ${node}` : arrow ? `arrow ${arrow}` : part.textContent!.trim();
      return [`${index} ${name}`, part];
    }),
  );

/** Whether the figure is as it was; an empty style attribute says nothing. */
const isLike = (figure: HTMLElement, whole: Node) => {
  const now = figure.cloneNode(true) as HTMLElement;
  now.querySelectorAll("[style='']").forEach((element) => element.removeAttribute("style"));
  return now.isEqualNode(whole);
};

describe("the diagrams", () => {
  diagrams.forEach(({ path, figure }) => {
    const root = `[data-${figure}-diagram]`;
    const replay = `${root} [data-replay]`;

    it(`shows ${path} whole at once, and moves only on Replay`, () => {
      cy.visitInTheme(path, "dark");
      cy.get(root).then(([element]) => {
        // At once: no retry, so nothing gets the time to finish.
        expect(unseen(element), "text not shown yet").to.deep.equal([]);
        const whole = element.cloneNode(true);
        cy.wait(1500).then(() => expect(isLike(element, whole), "still").to.equal(true));

        const seen = new Set<string>();
        cy.get(replay).click();
        cy.get(root).should("have.attr", "data-playing");
        cy.then(() => {
          expect(isLike(element, whole), "still").to.equal(false);
          if (figure === "film") watch(element, seen);
        });
        // The film of the home page takes about 47 seconds.
        cy.get(root, { timeout: 70000 }).should(() => {
          expect(isLike(element, whole), "whole again after the play").to.equal(true);
        });
        if (figure === "film")
          cy.then(() => {
            const parts = partsOfFilm(element);
            const missed = [...parts.keys()].filter((name) => !seen.has(name));
            expect(missed, "never shown during the play").to.deep.equal([]);
            // As they were played, which is not the order they stand in on the page.
            const scenes = [...seen].flatMap(
              (name) => parts.get(name)!.closest<HTMLElement>("[data-scene]")?.dataset.scene ?? [],
            );
            expect([...new Set(scenes)], "the order of the scenes").to.deep.equal([
              "gem",
              "generate",
              "configure",
              "yaml",
              "push",
              "install",
              "record",
              "hooks",
              "another",
            ]);
          });
      });
    });

    if (figure !== "film")
      it(`starts ${path} over when Replay is pressed during a play`, () => {
        cy.visitInTheme(path, "dark");
        cy.get(replay).click();
        cy.get(root).should("have.attr", "data-playing");
        cy.wait(300);
        cy.get(replay).click();
        cy.wait(200);
        cy.get(root).should("have.attr", "data-playing");
      });

    it(`shows ${path} whole after Back, also when left in the middle of a play`, () => {
      cy.visitInTheme(path, "dark");
      cy.get(root).then(([element]) => {
        const whole = element.cloneNode(true);
        cy.get(replay).click();
        cy.wait(700);
        // What the browser tells a page that it may bring back later.
        cy.window().then((page) => {
          page.dispatchEvent(new page.PageTransitionEvent("pagehide", { persisted: true }));
          expect(unseen(element), "text hidden when left").to.deep.equal([]);
        });
        cy.wait(1500).then(() => {
          expect(isLike(element, whole), "nothing moves any more").to.equal(true);
        });
      });
      cy.get("footer [rel='next']").click();
      cy.location("pathname").should("not.eq", path);
      cy.go("back");
      cy.location("pathname").should("eq", path);
      cy.get(root).then(([element]) => {
        expect(unseen(element), "text not shown yet").to.deep.equal([]);
      });
    });
  });

  describe("the film of the home page", () => {
    const film = "[data-film-diagram]";

    it("plays by itself on a first visit, skips to its end, and does not start again", () => {
      cy.visitInTheme("/", "dark", { firstVisit: true });
      cy.get(film).should("have.attr", "data-playing");
      cy.get(`${film} .replay__still`).should("not.be.visible");
      cy.get(`${film} .replay__playing`).should("be.visible").and("have.text", "Skip to the end");
      cy.get(`${film} [data-replay]`).click();
      cy.get(film).should("not.have.attr", "data-playing");
      cy.get(`${film} .replay__still`).should("be.visible");
      cy.get(`${film} .replay__playing`).should("not.be.visible");
      cy.get(film).then(([element]) => expect(unseen(element)).to.deep.equal([]));
      cy.get(`${film} [data-replay]`).should("have.focus");
      cy.reload();
      cy.wait(1000);
      cy.get(film).should("not.have.attr", "data-playing");
    });

    it("stays still on a first visit when motion is reduced, with every command to read", () => {
      cy.visitInTheme("/", "dark", { firstVisit: true, reducedMotion: true });
      cy.wait(1000);
      cy.get(film).should("not.have.attr", "data-playing");
      for (const command of filmTranscript.flatMap(({ commands }) => commands))
        cy.contains(`${film} .line:visible`, command);
      cy.get("[data-node]")
        .should("be.visible")
        .and("have.length", 5 + folders.length);
    });

    it("links each agent's folder on one line, beside the shared one", () => {
      for (const width of [1280, 1100, 1024, 360, 320]) {
        cy.viewport(width, 844);
        cy.visitInTheme("/", "dark");
        cy.document().its("fonts.status").should("eq", "loaded");
        cy.get(film).then(([element]) => {
          const box = (part: string) => element.querySelector(part)!.getBoundingClientRect();
          // The map stands under the terminal, as wide as it, with no hole beside either.
          expect(box(".film__map").top).to.be.at.least(box(".film__terminal").bottom);
          expect(box(".film__map").left).to.be.closeTo(box(".film__terminal").left, 1);
          expect(box(".film__map").width).to.be.closeTo(box(".film__terminal").width, 1);
          for (const place of element.querySelectorAll<HTMLElement>("[data-node]"))
            expect(place.scrollWidth, place.dataset.node).to.be.at.most(place.clientWidth);
        });
        cy.get("[data-node='agents']").then(([shared]) => {
          const target = shared.getBoundingClientRect();
          for (const agent of folders) {
            const at = (part: string) =>
              Cypress.$(`[data-${part}='${agent}']`)[0].getBoundingClientRect();
            expect(at("arrow").left, agent).to.be.closeTo(at("node").right, 1);
            expect(at("arrow").right, agent).to.be.closeTo(target.left, 1);
            expect(at("arrow").top, agent).to.be.at.least(target.top - 1);
            expect(at("arrow").bottom, agent).to.be.at.most(target.bottom + 1);
          }
        });
      }
    });
  });

  it("installs only the names that match the filter", () => {
    cy.visitInTheme("/skills", "dark");
    cy.get("#filter-panel-google-cloud-data .filter__candidates [data-kept='true']").should(
      "have.length",
      3,
    );
    cy.contains(".filter__chip[data-kept='false']", "cloud-databases-onboarding-legacy");
  });

  it("breaks a filter only between its alternatives, inside its box", () => {
    for (const width of [800, 1024, 1280, 1440]) {
      cy.viewport(width, 900);
      cy.visitInTheme("/skills", "dark");
      cy.document().its("fonts.status").should("eq", "loaded");
      cy.get("#filter-panel-google-cloud-data .filter__piece")
        .should("have.length", 3)
        .each(([piece]) => {
          const { height, right } = piece.getBoundingClientRect();
          const line = parseFloat(getComputedStyle(piece).lineHeight);
          const box = piece.closest(".filter__regex")!.getBoundingClientRect();
          // Beside the panel of a small screen the long name breaks once more, at its hyphen.
          const lines = width === 1024 ? 2 : 1;
          expect(height, `${piece.textContent} at ${width}px`).to.be.at.most(lines * line + 2);
          expect(right).to.be.at.most(box.right + 1);
        })
        .last()
        .should("have.text", "|cloud-databases-onboarding\\z)/");
    }
  });

  it("switches sources with tabs and the arrow keys, each shown whole", () => {
    cy.visitInTheme("/skills", "dark");
    cy.get("[data-filter-diagram] [data-replay]").click();
    cy.get("#filter-tab-ruby-marketplace").click();
    cy.get("[data-filter-diagram]").should("not.have.attr", "data-playing");
    cy.get("#filter-panel-google-cloud-data").should("not.be.visible");
    cy.get("#filter-panel-ruby-marketplace")
      .should("be.visible")
      .then(([panel]) => {
        expect(unseen(panel)).to.deep.equal([]);
      });
    cy.get("#filter-tab-ruby-marketplace").trigger("keydown", { key: "ArrowRight" });
    cy.get("#filter-tab-bundled").should("have.attr", "aria-selected", "true").and("have.focus");
    cy.contains("#filter-panel-bundled .filter__chip[data-kept='false']", "python-conventions");
  });

  ["/lifecycle", "/everyday"].forEach((path) => {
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

  it("offers the command after a refresh elsewhere to copy by itself", () => {
    cy.visitInTheme("/everyday", "dark");
    cy.get("[data-place='pull'] .copy-button").then(($buttons) => {
      expect([...$buttons].map((button) => button.dataset.copy)).to.deep.equal([
        "dota local pull\ndota install",
        "dota install --overwrite",
      ]);
    });
  });

  it("never scrolls sideways when the window narrows after a play", () => {
    cy.visitInTheme("/install-steps", "dark");
    cy.get("[data-pipeline-diagram] [data-replay]").click();
    cy.get("[data-pipeline-diagram]").should("have.attr", "data-playing");
    cy.get("[data-pipeline-diagram]", { timeout: 20000 }).should("not.have.attr", "data-playing");
    cy.viewport(360, 900);
    cy.document().should((document) => {
      expect(document.documentElement.scrollWidth).to.be.at.most(360);
    });
  });

  diagrams.forEach(({ path, figure }) => {
    it(`offers no replay of ${path} when motion is reduced`, () => {
      cy.visitInTheme(path, "dark", { reducedMotion: true });
      cy.get("[data-replay]").should("not.be.visible");
      cy.get(`[data-${figure}-diagram]`).then(([element]) => {
        expect(unseen(element)).to.deep.equal([]);
      });
    });
  });
});
