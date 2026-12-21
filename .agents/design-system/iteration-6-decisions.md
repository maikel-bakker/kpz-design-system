# Iteration 6 decision record

This record settles the two accessibility and interaction contracts that must
exist before the segmented button or search components are implemented. The
component issues remain the implementation specifications; this page records
the semantics that their HTML/CSS layers, Web Components and React adapters
must preserve.

## Segmented button: selection semantics

Decision issue: [#157](https://github.com/maikel-bakker/kpz-design-system/issues/157)

### Contract

- Single-select mode uses native radio semantics: a named `fieldset` and
  `legend`, one radio per segment, and one checked value at a time.
- Multi-select mode uses native checkbox semantics: a named `fieldset` and
  `legend`, one checkbox per segment, and zero, one or several checked values.
- The group name is required. Prefer a visible `legend`; it may be visually
  hidden only when the surrounding UI already shows the question, and it is
  never removed from the accessibility tree. A placeholder, icon or selected
  value is not a substitute for the group name.
- Helper and error text describe the group (`aria-describedby` on the
  `fieldset`), not each segment. An error is shown as text; the invalid state
  is on the inputs (native validity, or `aria-invalid` on each input), because
  `aria-invalid` is not supported on a `group`.
- The selected state is exposed by the native checked state and the rendered
  check indicator. Colour alone is never the state cue. Forced-colors styling
  must preserve a perceivable selected state.

### Keyboard and focus

- Single-select follows native radio-group behaviour: the group has one Tab
  stop (the checked radio; before a value is chosen, the browser's own entry
  point: the first radio on Tab, the last on Shift+Tab). Arrow keys move, wrap
  and select, skipping disabled segments: Arrow Down and Arrow Up are next and
  previous in both directions, and Arrow Right and Arrow Left follow the
  writing direction, so Arrow Left means “next” in RTL.
- Once a single-select value has been chosen, activating it again does not
  clear the group. A group may start empty when it is not `required`; a
  `required` group becomes valid only after a value is chosen. If “none” is a
  meaningful answer after a choice, it is an explicit segment. Form reset
  restores the initial checked state.
- Multi-select follows checkbox behaviour: each enabled segment is a Tab
  stop, and Space toggles the focused segment. Arrow keys do not change
  selection and there is no roving-focus model in this mode.
- Disabled segments are not focusable or selectable. A disabled group disables
  every segment.

### Forms and assistive technology

- The plain HTML/CSS layer uses native inputs, so submission is one
  `name=value` entry for single-select and one repeated `name=value` entry per
  checked segment for multi-select. Native validity, submission and reset are
  the reference behaviour.
- The Web Component may proxy the same native controls, but it must expose the
  same accessible roles, checked states, keyboard behaviour and form values;
  it must not replace them with `aria-pressed` buttons.
- This settles the segmented-button semantics only. It does not settle the
  complete public API or layout of a generic checkbox group in [#84](https://github.com/maikel-bakker/kpz-design-system/issues/84).

## Search suggestions: shared combobox contract

Decision issue: [#158](https://github.com/maikel-bakker/kpz-design-system/issues/158)

### Architecture

- KPZI provides a shared combobox controller in `src/core/`, rather than
  embedding a private listbox in `kpzi-search` or introducing a public
  `kpzi-combobox` component now. Search and future autocomplete components own
  their input, popup and visual composition while sharing the interaction and
  accessibility state machine.
- The host owns fetching and result ordering. It supplies the controller with
  stable option descriptors (`id`, `value`, `label`, and optional `disabled`)
  and renders those options. Suggestions are not a required slotted custom
  element or an `<option>` contract.
- Suggestion rows may reuse the List HTML/CSS layer from [#144](https://github.com/maikel-bakker/kpz-design-system/issues/144), but their
  interaction semantics remain `role="option"` inside a `role="listbox"`.

### Accessible structure

- The input is the only focused element and has `role="combobox"`, an
  accessible label independent of its placeholder, `aria-autocomplete="list"`,
  `aria-expanded`, `aria-controls` and (when an option is active)
  `aria-activedescendant`.
- The popup has `role="listbox"`; each suggestion has `role="option"`, a stable
  id, an accessible label and `aria-selected` for the active option. Focus does
  not move into the popup.
- The popup is positioned through the shared anchor helper and closes on Tab,
  Escape, selection or loss of the combobox interaction. The active option is
  never conveyed by colour alone.

### Selection and keyboard

- The pattern is **list autocomplete with manual selection**. Typing changes
  the input value and may update suggestions, but it never silently commits an
  option. The input value changes to an option's value only when that option is
  explicitly chosen.
- Arrow Down and Arrow Up move the active option and wrap; Arrow Down opens a
  closed non-empty list. Enter commits the active option, or submits the typed
  query when no option is active. Escape closes the list without committing;
  pressing Escape again clears the input only where the host supports the
  search-specific clear behaviour. Tab closes without committing.
- A disabled option is exposed as disabled, cannot become active and cannot be
  committed.

### Result announcements

- A single polite live region announces the settled result count: “N
  suggestions” or “No suggestions”. It is updated after a 300ms quiet period
  following a result-set update, not on every key event, and identical messages
  are not repeated.
- The active option is announced through the combobox's
  `aria-activedescendant`; the count live region does not repeat every option's
  label. The host remains responsible for localising the messages.
- The controller does not fetch, debounce network requests, or decide when an
  application should submit. It exposes state and events so the host can do
  those things without breaking the accessible contract.

### Evidence required from the implementation

The future #161 Search PR must demonstrate the contract with interaction
stories in both themes and RTL where direction affects keys, axe checks, and a
manual screen-reader pass. It must test that focus remains in the input, the
active descendant and rendered highlight agree, manual selection is required,
the live region is polite and de-duplicated, and Tab/Escape do not commit a
value.
