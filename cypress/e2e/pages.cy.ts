import { oldAnchors, pages } from "../../src/data/pages";

const laptops = [
  [1280, 720],
  [1440, 900],
] as const;

/**
 * What a page hides, or scrolls inside itself, to look as if it fits. Text
 * for screen readers is clipped on purpose.
 */
const hiding = ({ document, getComputedStyle }: Window) =>
  [...document.querySelectorAll("html, body, main, main *")]
    .filter((element) => !element.closest(".visually-hidden, input"))
    .filter((element) => {
      if (getComputedStyle(element).overflowY === "visible") return false;
      return !element.closest("main > *") || element.scrollHeight > element.clientHeight + 1;
    })
    .map((element) => element.outerHTML.slice(0, 80));

/**
 * Text smaller than a page may set: 16px for what is read, 13.3px for code,
 * which is an extract in the body's code size. The labels of buttons are free.
 */
const tooSmall = ({ document, getComputedStyle }: Window) => {
  const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const small: string[] = [];
  while (texts.nextNode()) {
    const text = texts.currentNode.textContent!.trim();
    const element = texts.currentNode.parentElement!;
    if (!text || element.closest("script, style, header, button, .visually-hidden")) continue;
    if (!element.checkVisibility()) continue;
    const { fontFamily, fontSize } = getComputedStyle(element);
    const least = fontFamily.includes("IBM Plex Mono") ? 13.3 : 16;
    if (parseFloat(fontSize) < least) small.push(`${fontSize}: ${text}`);
  }
  return small;
};

describe("every page", () => {
  pages.forEach(({ path, heading }) => {
    it(`${path} fits a laptop screen`, () => {
      laptops.forEach(([width, height]) => {
        cy.viewport(width, height);
        cy.visitInTheme(path, "dark");
        cy.get("h1").should("contain.text", heading.split(" ")[0]);
        cy.document().its("fonts.status").should("eq", "loaded");
        cy.window().should((page) => {
          const root = page.document.documentElement;
          expect(root.scrollHeight, `height at ${width}×${height}`).to.be.at.most(height);
          expect(root.scrollWidth, `width at ${width}×${height}`).to.be.at.most(width);
          // It fits because it is short, not because something hides the rest.
          expect(hiding(page), "elements that hide what they hold").to.deep.equal([]);
          expect(tooSmall(page), "text shrunk to fit").to.deep.equal([]);
        });
      });
    });

    it(`${path} is short on a phone and never scrolls sideways`, () => {
      for (const width of [360, 390]) {
        cy.viewport(width, 844);
        cy.visitInTheme(path, "light");
        cy.document().its("fonts.status").should("eq", "loaded");
        cy.document().should(({ documentElement: root }) => {
          expect(root.scrollWidth).to.be.at.most(width);
          expect(root.scrollHeight / 844, "screens").to.be.at.most(2.4);
        });
        cy.window().should((page) => {
          expect(tooSmall(page), "text shrunk to fit").to.deep.equal([]);
        });
      }
    });

    it(`${path} grows when a reader zooms in to 200% and 400%`, () => {
      // Zooming in leaves the page fewer, larger pixels.
      for (const [width, height] of [
        [640, 360],
        [320, 180],
      ]) {
        cy.viewport(width, height);
        cy.visitInTheme(path, "dark", { reducedMotion: true });
        cy.window().should((page) => {
          expect(page.document.documentElement.scrollWidth).to.be.at.most(width);
          expect(hiding(page), "elements that hide what they hold").to.deep.equal([]);
        });
      }
    });
  });
});

describe("the navigation", () => {
  const profile = "[popovertarget='menu-profile']";
  const isOpen = (id: string, open: boolean) =>
    cy.get(`#${id}`).should(($menu) => {
      expect($menu[0].matches(":popover-open"), `${id} is open`).to.equal(open);
    });

  /** A browser closes a menu only for a real click, which Cypress does not make by itself. */
  const clickLikeAPerson = (selector: string) =>
    cy.get(selector).then(($element) => {
      const { left, top, width, height } = $element[0].getBoundingClientRect();
      const app = window.parent.document.querySelector<HTMLIFrameElement>("iframe.aut-iframe")!;
      const outer = app.getBoundingClientRect();
      const scale = outer.width / app.offsetWidth;
      const at = {
        x: outer.left + (left + width / 2) * scale,
        y: outer.top + (top + height / 2) * scale,
        button: "left",
        clickCount: 1,
      };
      for (const type of ["mousePressed", "mouseReleased"]) {
        cy.then(() =>
          Cypress.automation("remote:debugger:protocol", {
            command: "Input.dispatchMouseEvent",
            params: { type, ...at },
          }),
        );
      }
    });

  /** `cy.press` sends no key code, and the browser closes a menu only for a whole Escape. */
  const pressEscape = () => {
    for (const type of ["rawKeyDown", "keyUp"]) {
      cy.then(() =>
        Cypress.automation("remote:debugger:protocol", {
          command: "Input.dispatchKeyEvent",
          params: { type, key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 },
        }),
      );
    }
  };

  beforeEach(() => {
    cy.viewport(1280, 720);
    cy.visitInTheme("/skills", "dark");
  });

  for (const width of [320, 360, 768, 900, 1000, 1024, 1280]) {
    it(`shows the whole bar at ${width}px`, () => {
      cy.viewport(width, 740);
      cy.get("header a:visible, header button:visible").should(($items) => {
        expect($items.length).to.be.at.least(4);
        for (const item of $items) {
          const { left, right, top, bottom } = item.getBoundingClientRect();
          expect(left, item.textContent!.trim()).to.be.at.least(0);
          expect(right, item.textContent!.trim()).to.be.at.most(width);
          expect(top, item.textContent!.trim()).to.be.at.least(0);
          expect(bottom, item.textContent!.trim()).to.be.at.most(52);
        }
      });
    });
  }

  it("is fixed, with small pills", () => {
    cy.get("header").should("have.css", "position", "fixed");
    cy.get(".bar .pill").each(($pill) => {
      expect($pill[0].getBoundingClientRect().height).to.be.within(24, 32);
    });
  });

  it("marks the page and its menu", () => {
    cy.get(profile).should("have.attr", "aria-current", "true").click();
    cy.get("#menu-profile [aria-current='page']").should("have.attr", "href", "/skills");
  });

  it("opens one menu at a time, under its pill, and closes on a click elsewhere", () => {
    cy.get(profile).click();
    isOpen("menu-profile", true);
    cy.get("#menu-profile").then(($menu) => {
      const pill = Cypress.$(profile)[0].getBoundingClientRect();
      const menu = $menu[0].getBoundingClientRect();
      expect(menu.left).to.be.closeTo(pill.left, 2);
      expect(menu.top).to.be.at.least(pill.bottom);
    });
    cy.get("[popovertarget='menu-install']").click();
    isOpen("menu-profile", false);
    isOpen("menu-install", true);
    clickLikeAPerson("h1");
    isOpen("menu-install", false);
  });

  it("works from the keyboard", () => {
    cy.get(profile).focus();
    cy.press(Cypress.Keyboard.Keys.SPACE);
    isOpen("menu-profile", true);
    cy.press(Cypress.Keyboard.Keys.TAB);
    cy.focused().should("have.attr", "href", "/profile");
    cy.press(Cypress.Keyboard.Keys.DOWN);
    cy.focused().should("have.attr", "href", "/starting-points");
    cy.press(Cypress.Keyboard.Keys.UP);
    cy.focused().should("have.attr", "href", "/profile");
    pressEscape();
    isOpen("menu-profile", false);
    cy.focused().should("have.attr", "popovertarget", "menu-profile");
    cy.press(Cypress.Keyboard.Keys.DOWN);
    isOpen("menu-profile", true);
    cy.focused().should("have.attr", "href", "/profile");
    cy.focused().click();
    cy.location("pathname").should("eq", "/profile");
    cy.go("back");
    cy.location("pathname").should("eq", "/skills");
    isOpen("menu-profile", false);
  });

  it("folds into one menu on a phone, with room for fingers", () => {
    cy.viewport(360, 740);
    cy.get(".bar").should("not.be.visible");
    cy.get("[popovertarget='menu-all']").click();
    isOpen("menu-all", true);
    cy.get("#menu-all details[open]").should("have.length", 1).and("contain.text", "Your profile");
    cy.get("#menu-all details[open] a").each(($link) => {
      expect($link[0].getBoundingClientRect().height).to.be.at.least(44);
    });
    cy.contains("#menu-all summary", "Install").click();
    cy.contains("#menu-all a", "First machine").click();
    cy.location("pathname").should("eq", "/install");
  });

  it("goes to the next and the previous page, and back", () => {
    cy.get("footer [rel='next']").should("have.attr", "href", "/instructions").click();
    cy.location("pathname").should("eq", "/instructions");
    cy.get("footer [rel='prev']").should("have.attr", "href", "/skills");
    cy.go("back");
    cy.location("pathname").should("eq", "/skills");
    cy.go("forward");
    cy.location("pathname").should("eq", "/instructions");
  });

  it("follows those links with the left and right arrows", () => {
    cy.get("body").trigger("keydown", { key: "ArrowRight" });
    cy.location("pathname").should("eq", "/instructions");
    cy.get("body").trigger("keydown", { key: "ArrowLeft" });
    cy.location("pathname").should("eq", "/skills");
  });

  it("follows them on the home page too, while its film plays and after its button", () => {
    cy.visitInTheme("/", "dark", { firstVisit: true });
    cy.get("[data-film-diagram]").should("have.attr", "data-playing");
    cy.get("body").trigger("keydown", { key: "ArrowRight" });
    cy.location("pathname").should("eq", "/why");
    cy.get("body").trigger("keydown", { key: "ArrowLeft" });
    cy.location("pathname").should("eq", "/");
    cy.get("[data-film-diagram] [data-replay]").click().trigger("keydown", { key: "ArrowRight" });
    cy.location("pathname").should("eq", "/why");
  });

  describe("leaves an arrow alone", () => {
    beforeEach(() => {
      const followed = cy.stub().as("followed");
      cy.document().then((document) => {
        document.querySelector("footer")!.addEventListener("click", followed);
      });
    });

    const press = (selector: string, held: Partial<KeyboardEventInit> = {}) =>
      cy
        .get(selector)
        .first()
        .trigger("keydown", { key: "ArrowRight", ...held });
    const stayed = () => cy.get("@followed").should("not.have.been.called");

    it("with a modifier, and on the filter tabs", () => {
      press("body", { altKey: true });
      press("[role='tab']");
      stayed();
    });

    it("while a menu is open", () => {
      cy.get(".bar [popovertarget]").first().click();
      press(".bar [popovertarget]");
      stayed();
    });

    it("in something that scrolls sideways", () => {
      cy.document().then((document) => {
        const box = document.createElement("div");
        box.id = "wide";
        box.style.cssText = "width: 100px; overflow-x: auto; white-space: nowrap";
        box.textContent = "a line that is much too long for its box".repeat(3);
        document.body.append(box);
      });
      press("#wide");
      stayed();
    });

    it("on a page enlarged with two fingers", () => {
      cy.window().then((page) => {
        Object.defineProperty(page.visualViewport!, "scale", { get: () => 2 });
      });
      press("body");
      stayed();
    });
  });

  it("leaves an arrow to a radio button", () => {
    cy.visitInTheme("/", "dark");
    const followed = cy.stub().as("followed");
    cy.document().then((document) => {
      document.querySelector("footer")!.addEventListener("click", followed);
    });
    cy.document().then((document) => {
      const radio = document.createElement("input");
      radio.type = "radio";
      document.body.append(radio);
    });
    cy.get("input[type='radio']").trigger("keydown", { key: "ArrowRight", force: true });
    cy.get("@followed").should("not.have.been.called");
  });
});

describe("links to the old one-page site", () => {
  Object.entries(oldAnchors).forEach(([id, path]) => {
    it(`/#${id} leads to ${path}`, () => {
      cy.visit(`/#${id}`);
      cy.location("pathname").should("eq", path);
      cy.location("hash").should("eq", "");
    });
  });
});

describe("an address with an unknown anchor", () => {
  it("stays on the home page", () => {
    cy.visit("/#constructor");
    cy.get("h1").should("be.visible");
    cy.location("pathname").should("eq", "/");
  });
});

describe("going from page to page", () => {
  /** The rules of the page's own styles, with the condition each stands under. */
  const rules = (document: Document) =>
    [...document.styleSheets].flatMap((sheet) => [...sheet.cssRules]).map((rule) => rule.cssText);

  it("fades for 350 milliseconds, and only for those who like motion", () => {
    cy.visitInTheme("/", "dark");
    cy.document().should((document) => {
      const asking = rules(document).filter((text) => text.includes("@view-transition"));
      expect(asking).to.have.length(1);
      expect(asking[0]).to.match(/^@media \(prefers-reduced-motion: no-preference\)/);
      expect(
        rules(document).some(
          (text) =>
            text.startsWith("::view-transition") && /animation-duration: (350ms|0\.35s)/.test(text),
        ),
      ).to.equal(true);
    });
    cy.get("header").should("have.css", "view-transition-name", "site-header");
    cy.get("footer").should("have.css", "view-transition-name", "site-footer");
  });
});
