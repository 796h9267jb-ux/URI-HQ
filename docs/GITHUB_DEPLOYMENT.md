# Publish URI HQ with GitHub Pages

## What GitHub receives

GitHub receives the application source and publish-safe structural code. It does not receive the private URI HQ knowledge base, local grades, advisor messages, housing information, accessibility information, personal documents, or uploaded submission files.

## Create the repository

1. Sign in to GitHub.
2. Create a new repository named `uri-hq`.
3. Choose Public if using standard free GitHub Pages.
4. Do not add a README, `.gitignore`, or license during creation because this repository already contains its files.

## Push this repository

From Terminal inside the project folder:

```bash
git remote add origin https://github.com/YOUR-USERNAME/uri-hq.git
git branch -M main
git push -u origin main
```

GitHub may ask you to sign in or use a personal access token through the browser credential flow.

## Confirm CI

1. Open the repository on GitHub.
2. Open the Actions tab.
3. Select the `CI` workflow.
4. Confirm the `release-check` job passes.
5. Open the uploaded Playwright report if a browser test fails.

The workflow installs dependencies, installs Chromium, and runs lint, typecheck, Vitest, production build, privacy scan, and desktop/mobile Playwright tests.

## Enable Pages

1. Open repository Settings.
2. Select Pages.
3. Under Build and deployment, set Source to `GitHub Actions`.
4. Open the Actions tab.
5. Run `Deploy GitHub Pages` manually if it has not started automatically.
6. Wait for both `verify` and `deploy` to pass.

The live address will normally be:

```text
https://YOUR-USERNAME.github.io/uri-hq/
```

## First live test

1. Open the live site.
2. Refresh the Dashboard.
3. Open and refresh Courses, Assignments, Calendar, Search, Files, Settings, and COM 100.
4. Import the private Markdown knowledge base through the local import control.
5. Confirm COM 100 states.
6. Close and reopen the browser.
7. Confirm the private import and settings remain.
8. Repeat the import separately on another device only when you want that device to have the private data.

## Updating the live site later

After making and testing changes:

```bash
git add .
git commit -m "Describe the update"
git push
```

A push to `main` runs verification before deployment. A failed release check prevents the site from being redeployed.
