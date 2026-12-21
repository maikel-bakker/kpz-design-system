import '../icon';
import '../../icons/search';
import '../../icons/close';
import {
  KpziComboboxController,
  KpziElement,
  bool,
  str,
  type KpziComboboxOption,
} from '../../core';
import { positionAnchor, type KpziAnchorDisposer } from '../../core/anchor';
import { searchHostStyles, searchStyles } from './kpzi-search.css';

/** A suggestion the app supplies. `id` defaults to one derived from `value`. */
export interface KpziSearchSuggestion {
  readonly value: string;
  readonly label: string;
  readonly id?: string;
  readonly disabled?: boolean;
}

export const searchProps = {
  /** Required. The input's and the search landmark's name: a placeholder isn't a label. */
  label: str(),
  /** A hint shown while empty; never the only label. */
  placeholder: str(),
  /** The query. */
  value: str(),
  /** Form field name. */
  name: str('q'),
  disabled: bool(),
  /** The clear button's name, in the page's language. */
  clearLabel: str('Clear search'),
  /** The suggestions listbox's name. Default: "<label> suggestions". */
  suggestionsLabel: str(),
  /** The announced result count; `{count}` is replaced. Set it in the page's language. */
  countText: str('{count} suggestions'),
  /** The announced message when a query has no suggestions. */
  noResultsText: str('No suggestions'),
};

let searchId = 0;
let warnedMissingLabel = false;

/**
 * `<kpzi-search>`: a search landmark with a search bar and suggestions (APG list autocomplete with
 * manual selection, through the shared combobox controller).
 *
 * Set `suggestions` after each `input` event, when the results arrive; the list opens on a
 * non-empty result while the user is typing and the count is announced once it settles.
 *
 * @slot trailing - Actions after the input, for example a voice-search icon button.
 * @csspart input - The native search input.
 * @csspart suggestions - The suggestions listbox.
 * @fires input - As the user types or clears the query.
 * @fires search - Enter with no active suggestion. `detail: { query }`.
 * @fires change - A suggestion was chosen. `detail: { value, label }`.
 */
export class KpziSearch extends KpziElement({
  props: searchProps,
  styles: [searchStyles, searchHostStyles],
  shadow: { mode: 'open', delegatesFocus: true },
}) {
  static formAssociated = true;

  readonly #internals = this.attachInternals();
  readonly #bar: HTMLLabelElement;
  readonly #input: HTMLInputElement;
  readonly #clear: HTMLButtonElement;
  readonly #listbox: HTMLDivElement;
  readonly #combobox: KpziComboboxController;
  #anchor: KpziAnchorDisposer | undefined;
  #suggestions: readonly KpziSearchSuggestion[] = [];
  #defaultValue: string | undefined;
  #formDisabled = false;

  constructor() {
    super();
    const id = `kpzi-search-${++searchId}`;
    const bar = document.createElement('label');
    bar.className = 'kpzi-search';
    const icon = document.createElement('span');
    icon.className = 'kpzi-search__icon';
    icon.setAttribute('aria-hidden', 'true');
    const searchIcon = document.createElement('kpzi-icon');
    searchIcon.setAttribute('name', 'search');
    icon.append(searchIcon);
    const input = document.createElement('input');
    input.className = 'kpzi-search__input';
    input.type = 'search';
    input.id = id;
    input.autocomplete = 'off';
    input.setAttribute('part', 'input');
    const clear = document.createElement('button');
    clear.type = 'button';
    clear.className = 'kpzi-search__clear';
    const clearIcon = document.createElement('kpzi-icon');
    clearIcon.setAttribute('name', 'close');
    clear.append(clearIcon);
    clear.hidden = true;
    const trailing = document.createElement('slot');
    trailing.name = 'trailing';
    trailing.className = 'kpzi-search__trailing';
    bar.append(icon, input, clear, trailing);
    const listbox = document.createElement('div');
    listbox.className = 'kpzi-search__suggestions';
    listbox.id = `${id}-suggestions`;
    listbox.setAttribute('role', 'listbox');
    listbox.setAttribute('part', 'suggestions');
    listbox.hidden = true;
    const live = document.createElement('div');
    live.className = 'kpzi-search__live';
    live.setAttribute('role', 'status');
    live.setAttribute('aria-live', 'polite');
    live.setAttribute('aria-atomic', 'true');
    this.renderRoot.append(bar, listbox, live);
    this.#bar = bar;
    this.#input = input;
    this.#clear = clear;
    this.#listbox = listbox;
    this.#combobox = new KpziComboboxController({
      input,
      listbox,
      live,
      onCommit: (option) => this.#choose(option),
      onSubmit: (query) =>
        this.dispatchEvent(
          new CustomEvent('search', { bubbles: true, composed: true, detail: { query } }),
        ),
      onOpenChange: () => this.#syncAnchor(),
      onEscapeClosed: () => {
        if (input.value) this.#clearValue();
      },
      countMessage: (count) =>
        count === 0 ? this.noResultsText : this.countText.replace('{count}', String(count)),
    });
    input.addEventListener('input', this.#onInput);
    input.addEventListener('blur', this.#onBlur);
    clear.addEventListener('click', this.#onClear);
    // A pointer press on a suggestion must not blur the input: focus stays in the combobox.
    listbox.addEventListener('pointerdown', (event) => event.preventDefault());
    listbox.addEventListener('click', this.#onSuggestionClick);
    this.updateAll();
  }

  /** The current suggestions. Set it when results arrive; an empty array closes the list. */
  get suggestions(): readonly KpziSearchSuggestion[] {
    return this.#suggestions;
  }
  set suggestions(value: readonly KpziSearchSuggestion[]) {
    this.#suggestions = value ?? [];
    const options = this.#suggestions.map((suggestion, index) => this.#option(suggestion, index));
    this.#listbox.replaceChildren(
      ...options.map((option) => {
        const element = document.createElement('div');
        element.className = 'kpzi-search__suggestion';
        element.id = option.id;
        element.setAttribute('role', 'option');
        element.textContent = option.label;
        return element;
      }),
    );
    this.#combobox.options = options;
  }

  get form(): HTMLFormElement | null {
    return this.#internals.form;
  }

  connectedCallback(): void {
    this.#defaultValue ??= this.value;
    this.#internals.role = 'search';
    if (!this.label && !warnedMissingLabel) {
      warnedMissingLabel = true;
      console.warn('<kpzi-search>: set `label`; a placeholder is not a label.', this);
    }
  }

  disconnectedCallback(): void {
    this.#combobox.setOpen(false);
    this.#anchor?.();
    this.#anchor = undefined;
  }

  formResetCallback(): void {
    this.value = this.#defaultValue ?? '';
  }

  formStateRestoreCallback(state: string | File | FormData | null): void {
    if (typeof state === 'string') this.value = state;
  }

  formDisabledCallback(disabled: boolean): void {
    this.#formDisabled = disabled;
    this.update();
  }

  protected override update(): void {
    if (this.#input.value !== this.value) this.#input.value = this.value;
    const disabled = this.disabled || this.#formDisabled;
    this.#input.disabled = disabled;
    this.#input.placeholder = this.placeholder;
    this.#input.name = this.name;
    if (this.label) this.#input.setAttribute('aria-label', this.label);
    else this.#input.removeAttribute('aria-label');
    this.#internals.ariaLabel = this.label || null;
    this.#listbox.setAttribute(
      'aria-label',
      this.suggestionsLabel || (this.label ? `${this.label} suggestions` : 'Suggestions'),
    );
    this.#clear.setAttribute('aria-label', this.clearLabel);
    this.#clear.hidden = !this.value || disabled;
    this.#internals.setFormValue(disabled ? null : this.value);
    if (disabled) this.#combobox.setOpen(false);
  }

  #option(suggestion: KpziSearchSuggestion, index: number): KpziComboboxOption {
    const slug = suggestion.value.replace(/[^\w-]+/g, '-') || String(index);
    return {
      id: suggestion.id ?? `${this.#listbox.id}-${slug}`,
      value: suggestion.value,
      label: suggestion.label,
      disabled: suggestion.disabled,
    };
  }

  /** Places the open list under the bar, as wide as the bar. */
  #syncAnchor(): void {
    if (!this.#combobox.open) return;
    this.#listbox.style.inlineSize = `${this.#bar.getBoundingClientRect().width}px`;
    this.#anchor ??= positionAnchor(this.#bar, this.#listbox, {
      placement: 'block-end-start',
      offset: '4px',
    });
  }

  // The native `input` is composed, so it reaches the host's listeners after this one, by which
  // time `value` is current.
  #onInput = (): void => {
    this.value = this.#input.value;
    if (!this.value) this.#combobox.setOpen(false);
  };

  #onBlur = (): void => {
    this.#combobox.setOpen(false);
  };

  #onClear = (): void => {
    this.#clearValue();
    this.#input.focus();
  };

  #onSuggestionClick = (event: MouseEvent): void => {
    const target = (event.target as HTMLElement).closest<HTMLElement>('[role="option"]');
    if (!target) return;
    const index = [...this.#listbox.querySelectorAll('[role="option"]')].indexOf(target);
    this.#combobox.choose(index);
  };

  #clearValue(): void {
    this.value = '';
    this.#combobox.setOpen(false);
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  }

  #choose(option: KpziComboboxOption): void {
    this.value = option.value;
    this.dispatchEvent(
      new CustomEvent('change', {
        bubbles: true,
        composed: true,
        detail: { value: option.value, label: option.label },
      }),
    );
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-search': KpziSearch;
  }
}
