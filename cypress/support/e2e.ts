import "cypress-axe";

/**
 * Visits a page in a given theme, with motion reduced or not. The film plays
 * by itself only on a first visit.
 */
Cypress.Commands.add(
  "visitInTheme",
  (
    path: string,
    theme: "light" | "dark",
    options: { reducedMotion?: boolean; firstVisit?: boolean } = {},
  ) => {
    cy.visit(path, {
      onBeforeLoad(window) {
        window.localStorage.setItem("dota-gent-theme", theme);
        if (!options.firstVisit) window.sessionStorage.setItem(`film-played:${path}`, "true");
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
        options?: { reducedMotion?: boolean; firstVisit?: boolean },
      ): Chainable<void>;
    }
  }
}

export {};
