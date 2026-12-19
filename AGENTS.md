# Karpouzi Design System agent instructions

Karpouzi (KPZI) is a code-first design system. The implementation, semantic tokens, Storybook specimens, accessibility behavior, and documentation are the primary working source of truth. Figma is a later synchronization, review, and rapid-prototyping layer after the code contract is mature.

## Before working

- Read `.agents/AGENT_TASKS.md` and select the smallest role or set of roles that fits the request.
- Read the relevant skill under `.agents/skills/` before changing foundations, tokens, components, documentation, accessibility, or governance.
- Inspect the current implementation and preserve unrelated user changes.
- Treat existing generated output as evidence, not as the source of truth.

## KPZI workflow

1. Establish or update semantic tokens and written rules. Tokens live in `src/tokens/tokens.json` (DTCG format); `npm run tokens` generates `src/styles/tokens.css` from it. Never edit `tokens.css` by hand: `npm run lint` fails when it is out of date.
2. Build the HTML/CSS layer: the component's visual styles as standalone classes on native elements.
3. Define and implement the Web Component API and behavior on top of that layer.
4. Validate the component in Storybook with realistic content and states, in both plain HTML and the Web Component, in both the light and the dark theme, and right-to-left.
5. Write interaction tests through the component's component object (see "Interaction tests" below) and run them in both themes.
6. Document purpose, anatomy, usage, anti-patterns, accessibility, and APIs, including HTML/CSS usage, in `<Name>.mdx`. Record how the component works for assistive technology, and which WCAG 2.2 criteria it meets with the evidence for each, in its `Accessibility.mdx` (see "Accessibility pages" in `.agents/skills/documentation-template/SKILL.md`).
7. Add or update React adapters only after the core contract is stable.
8. Run type checking, linting, interaction tests, Storybook build, and relevant accessibility or visual checks.
9. Use Figma only after the preceding layers agree.

## Component layers

Every component is built in three layers, top down. Each layer adds to the one above it and never re-implements it.

Start a new component with `npm run new-component -- <name> [--element <tag>]`. It creates every file below (CSS, element, host styles, JSX types, React adapter, component object, stories, interaction stories in both themes, the docs page and the accessibility page) from one template, adds the stylesheet to `src/styles/components.css`, and prints the remaining steps. The output typechecks and its tests pass as generated; fill in every TODO before the component is complete.

1. **HTML/CSS** (`src/components/<name>/<name>.css`, collected in `src/styles/components.css`). The visual styles as BEM classes on native elements: `.kpzi-<name>`, modifiers `.kpzi-<name>--<modifier>`, inner elements `.kpzi-<name>__<element>`. The bare block class is the default variant and size. States come from native semantics (`:disabled`, `[aria-busy='true']`, `[aria-invalid='true']`), not state classes. Tokens only (component and semantic, never palette). No shadow-only selectors (`:host`, `::slotted`, `:host-context`) and no dependence on JavaScript. It must be usable on its own, without the Web Component.
2. **Web Component** (`kpzi-<name>.ts`, built on `KpziElement` from `src/core/`). Renders the same classes in its shadow root and adopts the layer's stylesheet unchanged (`styles: [layer, host]`), so both render identically. It adds only behavior (state, keyboard, form association, announcements) and host-only rules (`:host` display, live regions) in a separate sheet. Declare the public API once as a prop schema; observed attributes, accessors, React props and JSX types derive from it.
3. **React** (`react.tsx`, from `createReactAdapter`). A thin adapter over the Web Component. No styling and no behavior of its own.

A visual change goes in the HTML/CSS layer, so plain-HTML users and the Web Component get it together. If a style can only be expressed with shadow DOM, it belongs in the component's host sheet and the reason is written next to it.

## No global styles

KPZI styles only what it owns. Loading it changes nothing else on the page, and its components look right without any page reset.

- `src/styles/tokens.css` (custom properties and `color-scheme` on `:root`) and `src/styles/fonts.css` (`@font-face` only) are the only global CSS. KPZI ships no page styles, reset or base stylesheet; Storybook's canvas styles live in `.storybook/canvas.css`.
- Component CSS selects only its own `.kpzi-*` classes: no bare type selectors, `*` or `:root` (Stylelint enforces this). A type selector is fine inside or on a KPZI class (`.kpzi-x svg`).
- Each component sets what a reset would otherwise give it (`box-sizing`, `margin`, `font`, `color`) and depends on `tokens.css` alone. `src/foundations/isolation.test.ts` checks both directions.
- The stylesheets sit in cascade layers, `kpzi.tokens` and `kpzi.components` (`src/styles/components.css` imports each component with `layer(kpzi.components)`), so app styles override KPZI without specificity fights.

## Light and dark themes

KPZI has a light and a dark theme, and both are first-class. Everything going forward considers both: no change is done when it was only looked at in one theme.

- Colours come only from semantic tokens. Each semantic colour has a light and a dark value (`$value` and `$extensions.kpzi.darkValue` in `src/tokens/tokens.json`, emitted as `light-dark(<light>, <dark>)` in `src/styles/tokens.css`). A new semantic colour needs both values.
- Never hard-code a colour, and never write theme-specific CSS in components (no `prefers-color-scheme` or `[data-kpzi-theme]` selectors in component styles). Components get both themes for free from the tokens.
- The page follows the OS by default; `data-kpzi-theme="light" | "dark"` forces a theme on `<html>` or on a section.
- Record contrast for both themes in `.agents/design-system/foundations.md` and the component docs, and re-run both records after any token change.
- Review every story in both themes (Storybook toolbar: Theme) and run accessibility checks in both.
- Images, icons and illustrations must work on both canvases or ship a variant per theme.

## Right-to-left

Every component works right-to-left (Arabic, Hebrew, Persian, Urdu) without overrides.

- Use logical properties and values: `margin-inline-start`, `padding-block`, `inset-inline-end`, `border-start-start-radius`, `text-align: start`. Stylelint rejects left/right properties and values and 4-value shorthands in `src/**/*.css`. `width`, `height`, `top` and `bottom` stay allowed: they only change in vertical writing modes, which KPZI does not support.
- Never write direction-specific CSS (`[dir='rtl']`, `:dir()`) in components; logical properties flip on their own, including inside shadow roots.
- Review every story right-to-left too (Storybook toolbar: Direction).
- Components whose behaviour depends on direction (arrow-key navigation in radio groups, tabs, menus and sliders, where "next" flips) also run their interaction tests right-to-left: wrap the story in `inDirection('rtl', story)` from `src/testing/` (it sets the Storybook Direction global and asserts the canvas is right-to-left), combined with `inTheme`, so each such behaviour runs in both themes in both directions. The radio group is the reference (`KpziRadio.interactions.stories.tsx`).
- Directional icons (arrows, chevrons, send) mirror right-to-left; other icons do not. Mark them `"mirror": true` in `src/icons/icons.json`; `.kpzi-icon--mirror:dir(rtl)` in `icon.css` is the one sanctioned direction selector (Storybook: Foundations/Icons).

## Interaction tests

Every component has interaction tests written with the Component Object Model. The rules are in `.agents/skills/interaction-testing/SKILL.md`. In short:

- A component object per component, `src/components/<name>/kpzi-<name>.object.ts`, extending `KpziComponentObject` from `src/testing/`. It wraps queries (state getters) and actions (click, keyboard) and holds no assertions. Testing Library role queries do not reach into shadow roots, so tests use the object instead of querying the shadow DOM.
- Play functions in `Kpzi<Name>.interactions.stories.tsx` (title `Components/<Name>/Interaction tests`) use only the object for the component, and every behavior is exported once per theme with `inTheme('light' | 'dark', story)`.
- Tests run in headless Chromium, Firefox and WebKit through the Storybook Vitest addon: `npm run test-storybook` (`KPZI_TEST_BROWSERS=firefox` runs a subset). Every story runs twice per browser, with the OS in light and in dark mode, and the a11y addon (axe) fails a test on any violation (`test: 'error'`), so accessibility regressions block CI in both themes.
- Write tests that hold in every engine: no assumptions that only Chromium meets (computed values, event order, focus quirks). A test is skipped in one browser only for a real browser limitation, with a comment naming it and an issue link, never by weakening the assertion. The browser support policy is in `.agents/design-system/foundations.md` ("Browser support").
- A story that needs an exception turns off one axe rule in `parameters.a11y.config.rules` (`{ id: '<rule>', enabled: false }`), with the reason on the line above and a link to an issue if it can be fixed, like a lint disable comment. A story still in progress may use `parameters.a11y.test: 'todo'` (reported, not failing) and must not be merged that way.
- When a component's internals change, update its object, not every test.

## Unit tests

Non-visual code (`src/core/`, and any future utils) has Vitest unit tests next to it: `<file>.test.ts` or `<file>.test.tsx`. They run in the same headless Chromium, Firefox and WebKit as the Storybook tests (Vitest project `unit`), so custom elements, shadow DOM and constructable stylesheets behave as in a real browser. Import `describe`, `it` and `expect` from `vitest` explicitly. Give every test element a unique tag, because custom element registrations cannot be undone. Component behavior is tested through component objects and interaction stories, not unit tests.

## Completion rule

A component or foundation change is not complete until implementation, Storybook coverage, interaction tests, documentation, and accessibility behavior agree, in both the light and the dark theme. A component without a component object and passing interaction tests in both themes is not complete, and a change to `src/core/` or utils is not complete without passing unit tests that cover it. Record unresolved decisions rather than silently inventing conventions.

## Decisions

Open design-system decisions are GitHub issues labelled `decision` (plus `component:<name>`, `foundations` or `tooling`). The issue is where the decision is discussed and settled; the docs keep only a short pointer.

- **Open:** a component page's "Open decisions" list and the "Unresolved decisions" list in `.agents/design-system/foundations.md` hold one line per decision with a link to its issue. A topic that affects several components or foundations has one issue, linked from every page it affects.
- **New:** when work surfaces an unsettled question, open an issue (`gh issue create --label decision,…`) and add the linked line to the docs. Do not invent a convention to fill the gap.
- **Resolved:** the PR that settles a decision closes its issue (`Closes #N`), updates the code, tokens and docs, removes the open line, and adds a dated entry to the page's "Resolved decisions" log with a link to the issue.
- **Known limitations** stay in the docs as facts about current behaviour; a fixable one may link to an issue.

## Linting and formatting

ESLint (`eslint.config.js`) lints TypeScript with type information, React hooks in adapters and stories, and Storybook's CSF rules. Stylelint (`stylelint.config.js`) lints all CSS and enforces the HTML/CSS layer rules in `src/components/**/*.css`: KPZI BEM class names, no raw colours or palette tokens, no shadow-only selectors (`:host`, `::slotted`, `::part`), and no theme-specific CSS (`prefers-color-scheme`, `[data-kpzi-theme]`).

Prettier (`prettier.config.js`) owns formatting for code, CSS, JSON, YAML and Markdown; the linters carry no formatting rules. MDX, `CHANGELOG.md` and generated files are excluded in `.prettierignore`. In Markdown, leave a blank line between a table or list and the text after it, or it becomes part of the table or list.

- Fix the code rather than disabling a rule. A disable comment names the rule and says why on the line above it; unused disable comments are errors.
- Change a project-wide rule in the config, with the reason next to it.

## Commits

Commits follow [Conventional Commits](https://www.conventionalcommits.org/): `<type>(<scope>): <subject>`, for example `feat(button): add destructive variant`. A husky `commit-msg` hook runs commitlint (`commitlint.config.js`), and the `pre-commit` hook runs the type check and the linters. CI lints the commits again.

- Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
- Scope: the component name (`button`) or the area (`core`, `tokens`, `testing`, `storybook`, `docs`, `ci`, `deps`), in kebab-case.
- A breaking change uses `!` after the type or scope (`feat(button)!: …`) and a `BREAKING CHANGE:` footer that says what to change. That footer becomes the migration note in the changelog; a longer migration guide goes in the component docs.

## Branches and pull requests

`main` is protected: every change lands through a pull request, and the CI jobs must pass first. Nobody pushes to `main` directly, agents included.

- Branch from `main` with a name that matches the change: `<type>/<short-description>`, for example `feat/button-danger-variant`.
- Open the PR with `gh pr create`. Its title is a Conventional Commit, because the PR is squash-merged and the title becomes the commit on `main`. CI lints the title.
- Fill in the PR template's checklist and evidence. When the change is visible, add screenshots (before and after, light and dark) or a video for behaviour, under "Screenshots / video"; otherwise delete that section. A PR that settles a decision says `Closes #N`.
- Merge with squash only. The branch is deleted after merging.

## Releases

The package is `@kpzi/design-system` on npm. Releases are automated with release-please (`.github/workflows/release.yml`, `release-please-config.json`):

- On every push to `main`, release-please updates a release PR that bumps the version in `package.json` and writes the `CHANGELOG.md` entry from the Conventional Commits since the last release. `feat` and `fix` bump the version; before 1.0 a breaking change bumps the minor version.
- Merging the release PR tags a GitHub release and publishes to npm through trusted publishing (OIDC, with provenance). No npm token is stored.
- Do not edit `CHANGELOG.md` or the version by hand in feature PRs. The changelog is only as good as the commit messages, so write titles and `BREAKING CHANGE:` footers for the people who use the package.
- `npm run build` builds the package into `dist/`; `npm run check-package` builds it and lints it with publint. `npm run size` checks each entry point against its brotli budget in `.size-limit.json`; a new entry point gets a budget, and raising one is a deliberate change explained in the PR. A new component adds an entry in `vite.lib.config.ts` and matching subpaths in `package.json` "exports". `package.json` "sideEffects" applies to this package's own `src/` files too, so a module that registers an element (a component's `index.ts`, which calls `defineElement`) must match an entry there; otherwise the production bundler drops the side-effect-only `import './index'` in its stories and the built Storybook shows unregistered elements. `src/components/*/index.ts` is listed for that reason, and `npm run check-storybook` (in CI) catches a regression. The build also writes `dist/custom-elements.json` (`scripts/build-manifest.mjs`) from each component's prop schema, the JSDoc on its keys and the class JSDoc (`@slot`, `@csspart`, `@fires`), so document the API there.
- Merging a release PR publishes publicly, so it needs the user's explicit go-ahead.

## CI and hosting

`.github/workflows/ci.yml` runs on every pull request and push to `main`: commitlint, type check, linting, unit and interaction tests (one job per browser: Chromium, Firefox, WebKit), the package build with publint, bundle-size budgets, and the Storybook build. After the Storybook build, `npm run check-storybook` loads every component story from `storybook-static/` and fails if an element is not registered. A push to `main` that passes deploys `storybook-static` to GitHub Pages. Storybook is served from a sub-path, so links and assets in `.storybook/` must be relative (`./brand/…`, not `/brand/…`).

## Commands

- `npm run typecheck`
- `npm run tokens` (generate `src/styles/tokens.css` from `src/tokens/tokens.json`)
- `npm run lint` (the generated-tokens check, ESLint, Stylelint and the Prettier check; `npm run lint-fix` applies the safe fixes)
- `npm run format` (format everything with Prettier)
- `npm run test-unit` (unit tests, once)
- `npm run test-storybook` (interaction tests, once)
- `npm test` (both projects, watch mode)
- `npm run build-storybook`
- `npm run check-storybook` (serve `storybook-static/` statically and check that every `kpzi-*` element in the component stories is registered, in both themes; run after `npm run build-storybook`)
- `npm run storybook`
- `npm run build` (the npm package, into `dist/`)
- `npm run check-package` (build and lint the package with publint)
- `npm run size` (bundle sizes against the budgets in `.size-limit.json`; run after `npm run build`)
- `npm run new-component -- <name>` (scaffold a new component)
