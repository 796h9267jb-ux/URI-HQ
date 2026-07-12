# Milestone 5 — QA and release-readiness report

Date: 2026-07-12

## Release status

URI HQ is a deployment-ready release candidate. All checks that can execute in the build environment pass. The final browser end-to-end gate is committed and configured to run in GitHub Actions, because the current container blocks Chromium navigation to localhost, synthetic domains, and file URLs with `ERR_BLOCKED_BY_ADMINISTRATOR`.

This environment restriction is recorded as a limitation rather than misreported as an application failure or a passing browser test.

## Commands successfully run

```bash
npm ci
npm run lint
npm run typecheck
npm run test
npm run build
npm run privacy:scan
npm audit
```

## Results

- npm install/audit: PASS — 0 vulnerabilities
- Lint: PASS — 0 warnings, 0 errors
- TypeScript: PASS
- Vitest: PASS — 8 test files, 47 tests
- Production build: PASS
- Compiled-output privacy scan: PASS — all configured private markers absent
- IndexedDB schema: version 3 preserved
- GitHub Pages routing strategy: `createHashRouter`
- Route-level production code splitting: PASS
- Main production JavaScript chunk: approximately 392 KB minified; previous >500 KB warning removed

## Automated coverage retained from Milestones 1–4

- Publish-safe seed boundary
- Private-by-default classifications
- IndexedDB v1, v2, and v3 migration preservation
- Knowledge-base recognition, preview, editing, and private import
- Duplicate private-import detection
- User-edit protection
- COM 100 required statuses and eight tabs
- Assignment, submission, and grade separation
- Discussion initial-post and response deadlines
- Dashboard data updates
- Course archive and restore
- Assignment add and edit
- Calendar synchronization
- Search normalization
- Theme and privacy persistence at the database layer
- Structured backup compatibility
- Separate file-content backup
- File upload, checksums, linking, previews, immutable versions, archive, and restore
- Desktop and mobile navigation component rendering
- All core route component rendering

## New Milestone 5 release protections

- GitHub Actions browser E2E workflow
- Desktop and mobile Playwright projects
- Hash-route open/refresh tests
- Private-import browser workflow test
- COM 100 eight-tab browser test
- Persistent-browser-profile restart test
- Desktop/mobile navigation browser test
- Production privacy scan
- Route-level code splitting
- Explicit loading fallback for lazy routes
- Deployment workflow now blocks publication unless the full release check passes

## Browser E2E execution limitation in this container

The Playwright suite is present at `e2e/release.spec.ts`. Attempts to run it here reached a Chromium policy block before the page or route handler could load:

```text
net::ERR_BLOCKED_BY_ADMINISTRATOR
```

The same policy blocked localhost, synthetic HTTPS origins, and `file://` URLs. The suite is therefore configured for GitHub-hosted Ubuntu runners, where the CI workflow installs Chromium and executes `npm run release:check`.

Milestone 5 should be considered fully browser-verified only after the first GitHub Actions CI run passes and the live Pages deployment is checked on the user's Mac and iPhone.

## Privacy review

Confirmed:

- The public seed contains application structure only.
- The private Markdown knowledge base is not bundled.
- Uploaded private files are not bundled.
- Private records are created after local import.
- Structured backups clearly exclude uploaded file contents.
- File-content backups clearly include contents and are not described as encrypted.
- The production privacy scan fails the build if configured private markers appear in `dist`.

## Route and hosting review

- Routing uses `createHashRouter`.
- Direct GitHub Pages requests load the static `index.html`.
- Application routes exist after the URL hash, so refreshing a route does not require server fallback rules.
- Vite uses relative asset paths.
- GitHub Pages deployment uses the official Pages artifact and deploy actions.

## Known limitations

1. Browser E2E tests await execution in GitHub Actions because of the container browser policy.
2. IndexedDB and local files remain browser- and device-specific.
3. Automatic cross-device sync is not included.
4. Backups are plain validated JSON and are not encrypted.
5. Large file-content backups may become large because file bytes are base64 encoded.
6. Office-document browser previews are not implemented; those files remain downloadable.
7. The future AI assistant remains an architecture plan, not a functional feature.
8. Private knowledge must be imported separately on each browser/device.

## Release gate

Before calling the website a live beta:

1. Push the repository to GitHub.
2. Confirm the CI workflow passes, including Playwright.
3. Enable GitHub Pages with GitHub Actions as the source.
4. Confirm the deploy workflow passes.
5. Open and refresh every live route.
6. Import the private knowledge base on the live site.
7. Verify persistence after closing and reopening the browser.
8. Test the live site on Mac and iPhone.
9. Confirm the browser storage/privacy warning is understood.
