# © 2026 Konstantin Gredeskoul

set shell := ["bash", "-eu", "-o", "pipefail", "-c"]

[no-exit-message]
recipes:
    @just --choose

# Install dependencies with bun
setup:
    @command -v bun >/dev/null || curl -fsSL https://bun.sh/install | bash
    @bun install

# Start the dev server at http://localhost:4321
dev: setup
    @bun run dev

# Build the static site into dist/
build: setup
    @bun run build

# Format every file with Prettier
format: setup
    @bun run format

# Check formatting and types, as CI does
lint: setup
    @bun run lint

# Unit tests with coverage
test: setup
    @bun run test:coverage

# Check the built pages: tags, addresses, pictures, structured data, sitemap
test-built: build
    @bun run test:built

# Check the deployed site as search engines and link previews see it
check-live: setup
    @bun run check:live

# Redraw the picture GitHub shows for the gem's repository
github-card: setup
    @bun run github-card

# Cypress end-to-end and accessibility tests against a fresh build
e2e: build
    @bun run e2e

# Check in WebKit and Firefox that every page fits a laptop screen
fit: build
    @bunx playwright-core install webkit firefox
    @bun run fit

# Everything CI runs
ci: lint test test-built e2e fit
