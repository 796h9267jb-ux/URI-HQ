# Milestone 2 Test Report

Date: 2026-07-11

## Commands

```bash
npm run typecheck
npm run test
npm run lint
npm run build
```

## Results

- TypeScript typecheck: PASS
- Vitest files: 6 passed
- Vitest tests: 34 passed
- Lint: PASS, 0 warnings and 0 errors
- Production build: PASS

The build reports one non-failing optimization notice: the main JavaScript chunk is approximately 502 kB minified. Route-level code splitting is deferred until it can be introduced without destabilizing the approved milestone.

## Tested behavior

- Public seed excludes private academic records
- Additive migration from schema version 1 to version 2 preserves records
- Knowledge-base recognition and preview classification
- Draft plus unconfirmed-submission distinction
- Original Markdown private-source preservation
- User-edit preservation during seed and private-import updates
- Required COM 100 course, assignment, submission, and grade states
- Course archive and restore
- Assignment add and edit
- Separate initial-post and response deadlines
- Calendar synchronization after assignment date changes
- Search normalization for COM100 / COM 100
- Theme and privacy setting persistence
- Expanded structured backup export/import
- Milestone 1 backup compatibility
- Desktop and mobile navigation landmarks
- Rendering of all Milestone 2 core routes

## Screenshot note

The supplied screenshots use the production CSS and page markup with representative locally imported records. Direct Playwright navigation to localhost is blocked by the execution environment, so the captures were rendered through a static browser harness rather than a live-network route. Route rendering itself is covered by automated React tests and HashRouter remains in use.
