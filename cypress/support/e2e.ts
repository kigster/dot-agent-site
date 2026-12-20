import "cypress-axe";

/** Visits a page in a given theme, with motion reduced or not. */
Cypress.Commands.add(
  "visitInTheme",
  (path: string, theme: "light" | "dark", options: { reducedMotion?: boolean } = {}) => {
    cy.visit(path, {
      onBeforeLoad(window) {
        window.localStorage.setItem("dota-gent-theme", theme);
        if (options.reducedMotion) {
          const realMatchMedia = window.matchMedia.bind(window);
          cy.stub(window, "matchMedia").callsFake((query: string) =>
            query.includes("prefers-reduced-motion")
              ? ({ matches: true, media: query } as MediaQueryList)
              : realMatchMedia(query),
          );
        }
      },
    });
  },
);

declare global {
  namespace Cypress {
    interface Chainable {
      visitInTheme(
        path: string,
        theme: "light" | "dark",
        options?: { reducedMotion?: boolean },
      ): Chainable<void>;
    }
  }
}

export {};
