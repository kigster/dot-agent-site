import { defineConfig } from "cypress";

export default defineConfig({
  e2e: {
    baseUrl: "http://localhost:4322",
    viewportWidth: 1440,
    viewportHeight: 900,
    video: false,
    supportFile: "cypress/support/e2e.ts",
    specPattern: "cypress/e2e/**/*.cy.ts",
    setupNodeEvents(on) {
      on("task", {
        /** Prints accessibility violations to the terminal running Cypress. */
        logViolations(violations) {
          for (const violation of violations) {
            console.log(`${violation.id} (${violation.impact}): ${violation.help}`);
            for (const node of violation.nodes) console.log(`  ${node.target.join(" ")}`);
          }
          return null;
        },
      });
    },
  },
});
