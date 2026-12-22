# Iteration 9 decisions

## Autocomplete (#220)

**Resolved 2026-12-21.** Autocomplete is one single-value component, not a filterable `kpzi-select` plus a separate suggestion field. It builds on the existing internal combobox controller; there is no public `kpzi-combobox` API.

- Strict option selection is the default. `free-text` opts into accepting arbitrary values.
- Static light-DOM options are filtered by KPZI with `Intl.Collator` at base sensitivity; app-assigned `options` records are already filtered and remain app-owned, including async replacement and loading.
- Selection is manual: typing never commits. Arrow keys move the active descendant; Enter or a pointer choice commits. Escape explicitly restores the last committed option. A pending strict query remains visible and invalid after blur; the host value remains committed and no form value is submitted until an option is selected or the form is reset.
- The listbox owns the current option records. It exposes a localisable empty/loading row; one polite region announces the settled count or status.
- The first implementation supports one value only; multi-select is out of scope.

**Clarified 2026-12-22:** unmatched strict text is not silently restored or cleared on blur. The displayed query persists with invalid state, while the committed value remains unchanged. Form reset clears the query and restores the initial committed value. The same behavior is covered through the React adapter.

The public behavior and consumer guidance live in [`Autocomplete.mdx`](../../src/components/autocomplete/Autocomplete.mdx). The decision is tracked in [#220](https://github.com/maikel-bakker/kpz-design-system/issues/220).
