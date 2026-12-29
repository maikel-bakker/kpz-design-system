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
3. real input, asserted focus and at least one rendered-output check (the three rules below);
4. every behavior exported **twice**, pinned to each theme with the `inTheme('light' | 'dark', story)` helper (`globals.kpziTheme`), with a first step that asserts the instance resolved to that theme; a behavior that depends on text direction (arrow keys where "next" flips) is also exported right-to-left with `inDirection('rtl', story)` (`globals.kpziDirection`, a first step asserts the canvas direction), combined with `inTheme`: `inTheme('dark', inDirection('rtl', arrowKeys))`;
5. a passing `npm run test-storybook` run.

A component change is not complete while its interaction tests are missing, skipped or failing.

The three rules below exist because a test can pass while the component is broken for everyone: the iteration 3 tabs had no focusable tab in any browser, the progress indicator rendered in the browser-default colour and the snackbar opened in the middle of the screen, all with green CI (#135).

## Real input

- Component objects drive keyboard and pointer only through `this.user` (the play function's `userEvent`): `this.user.click`, `this.user.keyboard`, `this.user.type`, `this.user.pointer`. user-event sends the whole event sequence a browser sends and moves focus as a user does.
- Never build input events by hand: no `new KeyboardEvent()`, `new MouseEvent()`, `new PointerEvent()` (or any other `*Event` for input), no `element.dispatchEvent(...)` and no Testing Library `fireEvent`. A synthetic `keydown` on a host that never had focus reaches the component's handler and passes the test, while a real keyboard user cannot get there.
- ESLint enforces this (`no-restricted-syntax` in `eslint.config.js`) in `src/components/**/*.object.ts`, `src/components/**/*.interactions.stories.tsx` and `src/testing/`. A real exception, an event that no user action produces in a test (the `change` a browser fires when a user leaves an edited field, see `KpziTextFieldObject.commit()`), gets a disable comment with the reason on the line above. It is never an input event.
- `this.host.focus()` stays allowed for moving focus into a `delegatesFocus` host, because user-event's Tab does not walk into shadow roots. It does not prove that the component can take focus: the step after it asserts focus (below).

## Focus

- Every step that moves focus, or whose name mentions focus, keyboard or a key, asserts where focus is afterwards with the `KpziComponentObject` focus getters. Do not infer focus from a handler having run.
- `isFocused` is true only when the **control** has focus: the object's `focusTarget`, followed through shadow roots (`deepActiveElement`). An object whose host delegates focus overrides `protected get focusTarget()` to return the inner native control, so "the host is `document.activeElement`" never passes for "the button has focus".
- `isFocusVisible` checks `:focus-visible` on the same control; `containsFocus` is true while focus is anywhere inside the component (its shadow root, light-DOM children, nested components), for dialogs, menus and popovers; `focusedElement` is the element focus is on anywhere in the document, for "focus returns to the opener" checks.
- Assert the negative too: disabled controls are not focused after `focus()`, and focus leaves (or stays in) an overlay as the contract says.

## Rendered output

- Each component's interaction tests include at least one assertion on what the browser drew for its key visual: a computed style (fill, indicator or outline colour, transform) or geometry (size, placement, which side a handle is on). Attribute and class checks pass even when every rule in a stylesheet is dropped; these do not.
- The object exposes the value as a getter (`containerColor`, `boxColor`, `outlineColor`, `renderedSize`, `handleSide`); the test compares it with the token resolved independently in the same theme, `tokenColor(host, '--kpzi-…')` from `src/testing/`, so the check holds in both themes.
- Colours with a transition change over its duration: wait for the final value (`waitFor`), do not sleep.
- Overlays assert placement against their anchor or the viewport (`getBoundingClientRect()`), not just that they are open.
- This is the cheap part of visual testing. Visual regression in both themes (`npm run test-visual`) covers what one assertion per component cannot.

## Component objects

- One object per component. It wraps the host element and exposes **queries** (state getters: `isDisabled`, `isLoading`, `isFocused`, `isFocusVisible`, `announcement`, `theme`, `accessibleName`) and **actions** (`click`, `focus`, `pressEnter`, `pressSpace`, typing, selecting).
- Focus getters come from the base class (`isFocused`, `isFocusVisible`, `containsFocus`, `focusedElement`); override `focusTarget` instead of writing your own. See "Focus".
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
- Forms: submit with name and value, a native `SubmitEvent.submitter` with the same name and value, reset, `type="button"` not submitting.
- Keyboard: focus lands on the inner control (`isFocused`) and shows the focus ring (`isFocusVisible`), plus any arrow-key or Escape behavior with focus asserted after each key, in both directions when "next" depends on it (`inDirection`).
- Roving widgets: test wrapping and their configured Home/End and disabled-item rules, assert the focused item after every key, and cover dynamic and hidden items. Test the shared controller's options in `src/core/roving-focus.test.ts`.
- The key visual, rendered (see "Rendered output").
- Announcements and accessible names (`label` overrides).
- State changes over time: wait with the object's `waitFor*` helpers or Testing Library's `waitFor`, never with fixed sleeps longer than needed to prove that nothing happened.

## Limits to record, not hide

- user-event's Tab does not walk into shadow roots; objects focus the host (`delegatesFocus`). Real Tab order stays a manual check for the accessibility and visual QA role.
- user-event's events are untrusted, so they do not trigger `:hover` or `:active`; visual hover and pressed styles are reviewed by eye in Storybook, in both themes.
- Every test runs in Chromium, Firefox and WebKit. Skip a test in one browser only for a real browser limitation, with a comment naming it and an issue link; never weaken an assertion so it passes everywhere. The tests run current engine versions, so fallbacks for older supported browsers are reviewed by hand (`.agents/design-system/foundations.md`, "Browser support").
- The a11y addon runs in `test: 'error'` mode: an axe violation fails the story, in the light and in the dark run. See "Accessibility checks".

## Accessibility checks

- Fix an axe violation; do not switch the rule off. A disabled rule hides every failure of that rule, real ones included: the iteration 3 tabs switched off `aria-required-parent` for "an axe limitation" and so hid a missing `role="tablist"`.
- A real exception is a browser or axe limitation that is written down in a GitHub issue. The story turns off that one rule in `parameters.a11y.config.rules` (`{ id: '<rule>', enabled: false }`), with a comment on the line above that says why and links the issue, like a lint disable comment:

  ```ts
  rules: [
    // axe does not see the owning element across the shadow boundary:
    // https://github.com/maikel-bakker/kpz-design-system/issues/123
    { id: 'aria-required-parent', enabled: false },
  ],
  ```

- `npm run lint` (`npm run lint-a11y`, `scripts/check-a11y-exceptions.mjs`) fails on a disabled rule, `a11y: { test: 'off' }` or `a11y: { disable: true }` in a story or `.storybook/` without an issue link (a GitHub issue URL or `#N`) in the comment directly above it.
- A story still in progress may use `parameters.a11y.test: 'todo'` (reported, not failing) and must not be merged that way.
- Axe covers what it can detect automatically; the accessibility role still reviews keyboard, focus, names and announcements.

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

Tests added or changed, the rendered-output assertion per component, the component object API used or extended, the test run result (passed, failed, with names), a11y findings reported in each theme, and known limitations.
