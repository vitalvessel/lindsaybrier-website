# 0005 Content lives in the repo; no CMS

Status: accepted 2026-11-13.

## Decision
Markdown and YAML in this repo are the content source. Prices, booking links, areas and licenses live in `src/data/facts.yaml`. The letter lives in `src/data/letter.yaml` and Field Notes in `src/content/field-notes/`. Vercel deploys on every push to `main`. Lindsay's AI tools make changes through pull requests that she merges.

## Alternatives
A hosted CMS was rejected because it adds a monthly cost and a second login, and AI tools can't edit it as easily as files in a repo.

## Consequences
- Every edit to `facts.yaml` gets a dated line in `src/data/CHANGELOG.md`.
- `LB_RELEASE=1 npm run build` must pass with 0 errors before merging. `scripts/postbuild-checks.mjs` enforces the guardrails in `CONTEXT.md`.
