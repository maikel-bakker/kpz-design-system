---
name: interaction-testing
description: Write and maintain Storybook interaction tests for KPZI components through component objects (Component Object Model), run with the Vitest addon in both themes. Use when adding or changing a component's behavior, or when its tests fail.
---

# Interaction Testing

You are an expert in component interaction testing with Storybook play functions, Testing Library and Vitest browser mode.

## What You Do

You prove that a KPZI component behaves as its contract says, for pointer and keyboard users, in a real browser, in both the light and the dark theme. You write the tests against a reusable component object, so the same object serves play functions now and any later test (Vitest browser tests, portable stories, app-level tests).

## Rule

Every KPZI component ships with:

1. a **component object** `src/components/<name>/kpzi-<name>.object.ts`, extending `KpziComponentObject` from `src/testing/kpzi-component-object.ts`;
2. an **interaction stories file** `src/components/<name>/Kpzi<Name>.interactions.stories.tsx` (title `Components/<Name>/Interaction tests`, `tags: ['!autodocs']`) whose play functions use only that object for the component;
3. every behavior exported **twice**, pinned to each theme with the `inTheme('light' | 'dark', story)` helper (`globals.kpziTheme`), with a first step that asserts the instance resolved to that theme; a behavior that depends on text direction (arrow keys where "next" flips) is also exported right-to-left with `inDirection('rtl', story)` (`globals.kpziDirection`, a first step asserts the canvas direction), combined with `inTheme`: `inTheme('dark', inDirection('rtl', arrowKeys))`;
4. a passing `npm run test-storybook` run.

A component change is not complete while its interaction tests are missing, skipped or failing.

## Component objects

- One object per component. It wraps the host element and exposes **queries** (state getters: `isDisabled`, `isLoading`, `isFocused`, `isFocusVisible`, `announcement`, `theme`, `accessibleName`) and **actions** (`click`, `focus`, `pressEnter`, `pressSpace`, typing, selecting).
- Static finders: `all(root)`, `get(root, name)` (exactly one by accessible name, with an error that lists the names found), `find(root, name)` (waits), `of(host)`.
- Find hosts by accessible name, never by internal classes or shadow structure. Testing Library's role queries do not reach into shadow roots; that is why the object exists.
- Act on what the user hits: the inner native control, not the host.
- Route every action through the injected user-event instance (the play function's `userEvent`), so steps show in the Interactions panel.
- No assertions inside objects: tests own `expect`. Getters read live state; nothing is cached.
- When the component's internals change, fix the object, not the tests.
- Getters return the same value in Chromium, Firefox and WebKit. Where engines report a value differently, the object normalises it (for example `resize`, which Firefox computes as the physical `vertical`), so tests stay browser-neutral.

## What to cover (where relevant)

- Activation by pointer, Enter and Space; spies via `fn()` args.
- Disabled: not focusable, no activation, including a disabled ancestor `<fieldset>`.
- Loading or busy: focus kept, activation suppressed by pointer and keyboard, announcement set and cleared.
- Forms: submit with name and value, the host as `SubmitEvent.submitter`, reset, `type="button"` not submitting.
- Keyboard: focus lands on the inner control and shows the focus ring (`:focus-visible`), plus any arrow-key or Escape behavior, in both directions when "next" depends on it (`inDirection`).
- Announcements and accessible names (`label` overrides).
- State changes over time: wait with the object's `waitFor*` helpers or Testing Library's `waitFor`, never with fixed sleeps longer than needed to prove that nothing happened.

## Limits to record, not hide

- user-event's Tab does not walk into shadow roots; objects focus the host (`delegatesFocus`). Real Tab order stays a manual check for the accessibility and visual QA role.
- Synthetic events are untrusted; visual hover and pressed styles are reviewed by eye in Storybook, in both themes.
- Every test runs in Chromium, Firefox and WebKit. Skip a test in one browser only for a real browser limitation, with a comment naming it and an issue link; never weaken an assertion so it passes everywhere. The tests run current engine versions, so fallbacks for older supported browsers are reviewed by hand (`.agents/design-system/foundations.md`, "Browser support").
- The a11y addon runs in `test: 'error'` mode: an axe violation fails the story, in the light and in the dark run. A story that needs an exception turns off one axe rule in `parameters.a11y.config.rules` (`{ id: '<rule>', enabled: false }`), with the reason on the line above and a link to an issue if it can be fixed, like a lint disable comment. A story still in progress may use `parameters.a11y.test: 'todo'` (reported, not failing) and must not be merged that way. Axe covers what it can detect automatically; the accessibility role still reviews keyboard, focus, names and announcements.

## Unit tests

Interaction tests cover components. Non-visual code (`src/core/`, utils) gets Vitest unit tests instead:

- Put them next to the code as `<file>.test.ts` or `<file>.test.tsx`; the `unit` project in `vitest.config.ts` picks up `src/**/*.test.{ts,tsx}`.
- They run in headless Chromium, Firefox and WebKit, so use real DOM APIs (custom elements, shadow roots, `adoptedStyleSheets`) rather than mocks.
- Import `describe`, `it`, `expect` and `vi` from `vitest`. Give each test element a unique tag (registrations cannot be undone) and clean up `document.body` and `vi.stubGlobal` in `afterEach`.
- Test the contract (inputs, outputs, documented fallbacks), not private details. When fixing a bug in core, add the failing case first.
- Reference: `src/core/props.test.ts`, `src/core/kpzi-element.test.ts`, `src/core/react.test.tsx`.

## Commands

- `npm run test-unit`: unit tests, once.
- `npm run test-storybook`: all stories as tests (render, play, a11y) in headless Chromium, Firefox and WebKit, each in light and dark. `KPZI_TEST_BROWSERS=webkit` (comma-separated) runs a subset.
- `npm test`: both projects in watch mode.
- Storybook sidebar: "Run component tests" (needs `npm run storybook`).

## Output

Tests added or changed, the component object API used or extended, the test run result (passed, failed, with names), a11y findings reported in each theme, and known limitations.
