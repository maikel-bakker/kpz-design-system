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

Every component has interaction tests written with the Component Object Model; the full rules are in `.agents/skills/interaction-testing/SKILL.md`, which must be read before writing or changing tests. In short: a component object `src/components/<name>/kpzi-<name>.object.ts` (extending `KpziComponentObject` from `src/testing/`) wraps queries and actions and holds no assertions; play functions in `Kpzi<Name>.interactions.stories.tsx` use only that object, and export every behavior once per theme with `inTheme('light' | 'dark', story)`. Tests run in headless Chromium, Firefox and WebKit, each with the OS in light and in dark mode, and axe fails a story on any violation. Objects drive input only through user-event (ESLint rejects synthetic events), every focus or keyboard step asserts focus with the object's focus getters, each component has at least one computed-style or geometry assertion on its key visual, and an axe rule is switched off only with a linked issue on the line above (`npm run lint` checks it).

## Unit tests

Non-visual code (`src/core/`, and any future utils) has Vitest unit tests next to it (`<file>.test.ts` or `.test.tsx`), run in the same three browsers (Vitest project `unit`). See "Unit tests" in `.agents/skills/interaction-testing/SKILL.md`. Component behavior is tested through component objects, not unit tests.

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

## Commits, pull requests and releases

Read `.agents/skills/contributing-and-release/SKILL.md` before committing, opening a pull request, adding a package entry point or preparing a release. In short:

- Commits follow Conventional Commits, `<type>(<scope>): <subject>` (scope: the component or the area, in kebab-case); a breaking change uses `!` and a `BREAKING CHANGE:` footer. Hooks run commitlint, the type check and the linters.
- `main` is protected: branch as `<type>/<short-description>`, open the PR with `gh pr create` with a Conventional Commit title, fill in the template, squash-merge. Nobody pushes to `main`, agents included.
- Releases are automated by release-please. Do not edit `CHANGELOG.md` or the version by hand. Merging a release PR publishes publicly and needs the user's explicit go-ahead.
- A new component also needs a package entry point, `exports` and `sideEffects` entries and a size budget; `npm run new-component` prints them.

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
- `npm run test-visual` (compare every regular story with its image in `visual-baselines/`, in both themes; needs Docker, run after `npm run build-storybook`) and `npm run accept-visual` (make the images of the last run the baselines)
- `npm run storybook`
- `npm run build` (the npm package, into `dist/`)
- `npm run check-package` (build the package, lint it with publint, and install it in an empty app)
- `npm run size` (bundle sizes against the budgets in `.size-limit.json`; run after `npm run build`)
- `npm run new-component -- <name>` (scaffold a new component)

### Running checks

Run checks narrowly while iterating and fully once before calling work complete; long output costs time and context.

- While iterating on one component: `KPZI_TEST_BROWSERS=chromium npx vitest run --project=storybook --bail=1 src/components/<name>`. A failure is printed once instead of once per browser and theme.
- Before completion: the full `npm run test-storybook` (all browsers, both themes) and `npm run test-unit`.
- Read the end of long output first (`2>&1 | tail -40`), and open the rest of the log only when the summary says something failed. `npm run build-storybook` and `npm run build` print a line per chunk; their tail is enough unless they fail.
