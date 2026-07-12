# URI HQ

URI HQ is a local-first University of Rhode Island academic workspace built with React, Vite, TypeScript, Dexie/IndexedDB, and Tailwind CSS.

## Privacy model

The repository and compiled app contain only publish-safe application structure. Private knowledge-base content, grades, advisor communications, housing information, accessibility information, personal documents, and submission files are imported or created locally in the browser after launch.

## Local development

```bash
npm ci
npm run dev
```

## Verification

```bash
npm run check
```

The full browser release suite is:

```bash
npx playwright install chromium
npm run release:check
```

## Production build

```bash
npm run build
```

## Deployment

The repository includes GitHub Actions workflows for CI and GitHub Pages. See `docs/GITHUB_DEPLOYMENT.md` for the exact publishing steps.

## Milestone restore points

- Milestone 1 foundation: `39b558d`
- Milestone 2 core academic pages: `23d5c40`
- Milestone 3 COM 100 workspace: `4c2f301`
- Milestone 4 files and reliability: `6d0cd0a`

Milestone 5 adds final QA and deployment readiness without resetting IndexedDB or rewriting prior migration history.
