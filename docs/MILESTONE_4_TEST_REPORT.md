# Milestone 4 Test Report

## Commands

- `npm ci`
- `npm run lint`
- `npm run typecheck`
- `npm run test`
- `npm run build`

## Results

- npm audit: 0 vulnerabilities
- Lint: 0 warnings, 0 errors
- TypeScript: passed
- Vitest: 8 files passed, 47 tests passed
- Production build: passed

## Milestone 4 coverage

- Binary file contents stored locally in IndexedDB
- SHA-256 duplicate detection
- Private defaults for personal documents and submissions
- Course and assignment linking
- Immutable file version history
- Archive and restore
- Structured backup metadata without contents
- Separate file-content backup with contents
- Structured restore clearly marks missing contents
- Version 2 to version 3 migration preserves existing records
- Earlier Milestone 1–3 tests continue passing

## Build notice

Vite reports a non-failing optimization notice because the main minified JavaScript chunk is above 500 kB. This does not affect correctness, but route-level code splitting should be considered during final QA.
