---
name: contributing-and-release
description: KPZI commits, branches, pull requests, releases, packaging and CI. Use before committing, opening or updating a pull request, adding a package entry point for a new component, or preparing a release.
---

# Contributing and release

The rules for getting a KPZI change onto `main` and out to npm. `AGENTS.md` holds the short version; this is the full one.

## Commits

Commits follow [Conventional Commits](https://www.conventionalcommits.org/): `<type>(<scope>): <subject>`, for example `feat(button): add destructive variant`. A husky `commit-msg` hook runs commitlint (`commitlint.config.js`), and the `pre-commit` hook runs the type check and the linters. CI lints the commits again.

- Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
- Scope: the component name (`button`) or the area (`core`, `tokens`, `testing`, `storybook`, `docs`, `ci`, `deps`), in kebab-case.
- A breaking change uses `!` after the type or scope (`feat(button)!: …`) and a `BREAKING CHANGE:` footer that says what to change. That footer becomes the migration note in the changelog; a longer migration guide goes in the component docs.

## Branches and pull requests

`main` is protected: every change lands through a pull request, and the CI jobs must pass first. Nobody pushes to `main` directly, agents included.

- Branch from `main` with a name that matches the change: `<type>/<short-description>`, for example `feat/button-danger-variant`.
- Open the PR with `gh pr create`. Its title is a Conventional Commit, because the PR is squash-merged and the title becomes the commit on `main`. CI lints the title.
- Fill in the PR template's checklist and evidence.
- Every PR that adds or changes visible UI must include rendered Storybook evidence under `Screenshots / video`: screenshots in both the light and dark themes, covering the changed states. For a visual modification, include before and after captures when both states exist; for a new component, the rendered light and dark captures are sufficient. Capture after the specimen has finished rendering, and verify that the images show the component rather than a loading screen or Storybook chrome.
- Put the screenshots directly in the PR description by uploading or pasting them there; they do not need to be committed to the repository. Committed files such as `docs/screenshots/` are optional when they are useful for long-term documentation. Do not write `Not applicable` for a visible component change. Use a video instead only when motion or interaction is the evidence that matters, and still include light/dark screenshots when they communicate the visual result.
- If the change is not visible, remove the `Screenshots / video` section. A PR that settles a decision says `Closes #N`.
- Merge with squash only. The branch is deleted after merging.

## Releases

The package is `@kpzi/design-system` on npm. Releases are automated with release-please (`.github/workflows/release.yml`, `release-please-config.json`):

- On every push to `main`, release-please updates a release PR that bumps the version in `package.json` and writes the `CHANGELOG.md` entry from the Conventional Commits since the last release. `feat` and `fix` bump the version; before 1.0 a breaking change bumps the minor version.
- Merging the release PR tags a GitHub release and publishes to npm through trusted publishing (OIDC, with provenance). No npm token is stored.
- Do not edit `CHANGELOG.md` or the version by hand in feature PRs. The changelog is only as good as the commit messages, so write titles and `BREAKING CHANGE:` footers for the people who use the package.
- `npm run build` builds the package into `dist/`; `npm run check-package` builds it, lints it with publint and installs the packed package in an empty app. Hooks for contributors go in the `prepare` script: `preinstall`, `install` and `postinstall` also run in every app that installs the package. `npm run size` checks each entry point against its brotli budget in `.size-limit.json`; a new entry point gets a budget, and raising one is a deliberate change explained in the PR. A new component adds an entry in `vite.lib.config.ts` and matching subpaths in `package.json` "exports". `package.json` "sideEffects" applies to this package's own `src/` files too, so a module that registers an element (a component's `index.ts`, which calls `defineElement`) must match an entry there; otherwise the production bundler drops the side-effect-only `import './index'` in its stories and the built Storybook shows unregistered elements. `src/components/*/index.ts` is listed for that reason, and `npm run check-storybook` (in CI) catches a regression. The build also writes `dist/custom-elements.json` (`scripts/build-manifest.mjs`) from each component's prop schema, the JSDoc on its keys and the class JSDoc (`@slot`, `@csspart`, `@fires`), so document the API there.
- Merging a release PR publishes publicly, so it needs the user's explicit go-ahead.
- `packages/visual-regression` is a package of its own, `@kpzi/storybook-visual-regression`, with its own version, changelog, release PR and tags (`storybook-visual-regression-v…`). A commit that touches only that folder does not release the design system. Keep a change to the addon in its own PR: a `feat` or `fix` that touches files on both sides releases both packages. The folder must not import anything from KPZI; what is specific to KPZI goes in `visual.config.mjs`. `npm run check-package --workspace packages/visual-regression` lints it.

## CI and hosting

`.github/workflows/ci.yml` runs on every pull request and push to `main`: commitlint, type check, linting, unit and interaction tests (one job per browser: Chromium, Firefox, WebKit), the package build with publint, bundle-size budgets, and the Storybook build. A pull request that only changes agent and contributor docs (`AGENTS.md`, `CLAUDE.md`, `CONTRIBUTING.md`, `.agents/` outside `.agents/design-system/`, `.claude/`, and the PR and issue templates) skips the tests and the build; the `changes` job in `ci.yml` holds the list, and any other path runs everything. After the Storybook build, `npm run check-storybook` loads every component story from `storybook-static/` and fails if an element is not registered. A push to `main` that passes deploys `storybook-static` to GitHub Pages. Storybook is served from a sub-path, so links and assets in `.storybook/` must be relative (`./brand/…`, not `/brand/…`).

The `visual` job compares every regular story with its image in `visual-baselines/`, in the light and the dark theme. It is a required check: any difference fails it, and the job summary links a report with the images.

- A PR that changes how a story looks, or adds, renames or removes one, updates the baselines in the same PR: `npm run build-storybook`, `npm run test-visual`, look at the differences, then `npm run accept-visual`. In `npm run storybook`, the Visual tab does the same for one story, and the Visual regression page (sidebar, testing section) for all of them.
- Always make baselines with these commands. They render in the Playwright container, so an ARM machine (Apple silicon) and CI, which uses an ARM runner, produce the same images. An Intel machine renders a few soft shadows slightly differently: do not accept baselines there. A Playwright upgrade changes the browser, so it may need new baselines too.
- Accept only differences you have looked at and meant to make.
- Interaction stories are left out unless they are tagged `visual`; `no-visual` leaves a regular story out (`visual.config.mjs`).
