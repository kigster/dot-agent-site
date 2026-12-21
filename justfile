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

# Cypress end-to-end and accessibility tests against a fresh build
e2e: build
    @bun run e2e

# Everything CI runs
ci: lint test e2e
