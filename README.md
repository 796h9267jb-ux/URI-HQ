# URI HQ

A private, local-first URI academic workspace built with React, Vite, TypeScript, Tailwind CSS, and IndexedDB through Dexie.

## Milestone status

- Milestone 1 — Foundation: stable restore point `39b558d`
- Milestone 2 — Core Academic Pages: implemented and tested
- Milestone 3 — Complete COM 100: not started

## Local development

```bash
npm ci
npm run dev
```

## Quality checks

```bash
npm run typecheck
npm run test
npm run lint
npm run build
```

## Privacy

The repository contains application structure only. Private course enrollment, assignment progress, grades, advisor communications, accessibility information, housing details, personal documents, home-location details, and submission files are not bundled. They are imported locally into IndexedDB after launch.

## Routing

The application uses HashRouter so GitHub Pages route refreshes do not require a server-side fallback.

## Milestone 4

The Files workspace stores uploaded bytes locally in IndexedDB, preserves immutable versions, supports course/assignment linking, and keeps personal documents and submission files private by default. Structured backups exclude uploaded bytes; a separate clearly labeled file-content backup includes them.
