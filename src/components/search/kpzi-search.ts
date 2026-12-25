import '../icon';
import '../../icons/search';
import '../../icons/close';
import '../../icons/arrow-back';
import {
  KpziComboboxController,
  KpziElement,
  KpziModalSurfaceController,
  ExternalLabel,
  bool,
  oneOf,
  setFormAttribute,
  str,
  submitOnEnter,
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

export const SEARCH_VIEWS = ['docked', 'full-screen', 'auto'] as const;
export type KpziSearchView = (typeof SEARCH_VIEWS)[number];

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
  /** Docked bar, full-screen modal view, or full-screen below the compact breakpoint. */
  view: oneOf(SEARCH_VIEWS, 'docked'),
  /** Whether the full-screen view is open. Ignored while the resolved view is docked. */
  open: bool(),
  /** Accessible name of the full-screen view's back button. */
  backLabel: str('Close search'),
};

let searchId = 0;
let warnedMissingLabel = false;

/**
 * `<kpzi-search>`: a search landmark with a search bar and suggestions (APG list autocomplete with
 * manual selection, through the shared combobox controller). On compact windows, `view="auto"`
 * opens the same element as a full-screen modal search view.
 *
 * Set `suggestions` after each `input` event, when the results arrive; the list opens on a
 * non-empty result while the user is typing and the count is announced once it settles.
 *
 * @slot trailing - Actions after the input, for example a voice-search icon button.
 * @slot results - App-owned results rendered below the suggestions in the full-screen view.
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
  readonly #dialog: HTMLDialogElement;
  readonly #viewHeader: HTMLDivElement;
  readonly #back: HTMLButtonElement;
  readonly #combobox: KpziComboboxController;
  readonly #surface: KpziModalSurfaceController;
  readonly #externalLabel: ExternalLabel;
  #anchor: KpziAnchorDisposer | undefined;
  #suggestions: readonly KpziSearchSuggestion[] = [];
  #defaultValue: string | undefined;
  #formDisabled = false;
  #mediaQuery: MediaQueryList | undefined;
  #resolvedView: Exclude<KpziSearchView, 'auto'> = 'docked';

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
    const dialog = document.createElement('dialog');
    dialog.className = 'kpzi-search__view';
    const viewHeader = document.createElement('div');
    viewHeader.className = 'kpzi-search__view-header';
    const back = document.createElement('button');
    back.type = 'button';
    back.className = 'kpzi-search__back';
    const backIcon = document.createElement('kpzi-icon');
    backIcon.setAttribute('name', 'arrow-back');
    back.append(backIcon);
    viewHeader.append(back, bar);
    const results = document.createElement('slot');
    results.name = 'results';
    results.className = 'kpzi-search__results';
    dialog.append(viewHeader, results);
    this.renderRoot.append(bar, listbox, live, dialog);
    this.#bar = bar;
    this.#input = input;
    this.#clear = clear;
    this.#listbox = listbox;
    this.#dialog = dialog;
    this.#viewHeader = viewHeader;
    this.#back = back;
    this.#surface = new KpziModalSurfaceController(dialog, {
      escapeRoot: this,
      focusInitial: () => this.#input.focus(),
      onCancel: (event) => {
        const forwarded = new Event('cancel', { cancelable: true });
        if (!this.dispatchEvent(forwarded)) event.preventDefault();
      },
      onClose: () => this.#onViewClosed(),
    });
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
        else if (this.#dialog.open) this.#closeView();
      },
      countMessage: (count) =>
        count === 0 ? this.noResultsText : this.countText.replace('{count}', String(count)),
    });
    this.#externalLabel = new ExternalLabel(this, {
      internals: this.#internals,
      activate: () => input.focus(),
      onChange: () => this.update(),
    });
    submitOnEnter(input, () => this.form);
    input.addEventListener('input', this.#onInput);
    input.addEventListener('keydown', this.#onKeydown, { capture: true });
    input.addEventListener('blur', this.#onBlur);
    clear.addEventListener('click', this.#onClear);
    back.addEventListener('click', this.#onBack);
    bar.addEventListener('click', this.#onBarClick);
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

  set form(id: string | null | undefined) {
    setFormAttribute(this, id);
  }

  connectedCallback(): void {
    this.#defaultValue ??= this.value;
    this.#internals.role = 'search';
    this.#externalLabel.connected();
    if (!this.label && !this.#externalLabel.text && !warnedMissingLabel) {
      warnedMissingLabel = true;
      console.warn('<kpzi-search>: set `label`; a placeholder is not a label.', this);
    }
    this.#syncMediaQuery();
    this.#syncView();
  }

  disconnectedCallback(): void {
    this.#combobox.setOpen(false);
    this.#anchor?.();
    this.#anchor = undefined;
    this.#mediaQuery?.removeEventListener('change', this.#onMediaChange);
    this.#mediaQuery = undefined;
    this.#surface.dispose();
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
    const name = this.label || this.#externalLabel.text;
    if (name) this.#input.setAttribute('aria-label', name);
    else this.#input.removeAttribute('aria-label');
    this.#internals.ariaLabel = name || null;
    this.#listbox.setAttribute(
      'aria-label',
      this.suggestionsLabel || (name ? `${name} suggestions` : 'Suggestions'),
    );
    this.#clear.setAttribute('aria-label', this.clearLabel);
    this.#back.setAttribute('aria-label', this.backLabel);
    this.#dialog.setAttribute('aria-label', name || 'Search');
    this.#clear.hidden = !this.value || disabled;
    this.#internals.setFormValue(disabled ? null : this.value);
    if (disabled) this.#combobox.setOpen(false);
    this.#syncMediaQuery();
    this.#syncView();
  }

  #syncMediaQuery(): void {
    if (!this.isConnected || typeof window === 'undefined') return;
    if (this.view !== 'auto') {
      this.#mediaQuery?.removeEventListener('change', this.#onMediaChange);
      this.#mediaQuery = undefined;
      this.#resolvedView = this.view;
      return;
    }
    const query = '(width < 600px)';
    if (!this.#mediaQuery || this.#mediaQuery.media !== query) {
      this.#mediaQuery?.removeEventListener('change', this.#onMediaChange);
      this.#mediaQuery = window.matchMedia(query);
      this.#mediaQuery.addEventListener('change', this.#onMediaChange);
    }
    this.#resolvedView = this.#mediaQuery.matches ? 'full-screen' : 'docked';
  }

  #onMediaChange = (): void => {
    const previous = this.#resolvedView;
    this.#syncMediaQuery();
    if (previous !== this.#resolvedView) this.#syncView();
  };

  #syncView(): void {
    const shouldShow = this.isConnected && this.#resolvedView === 'full-screen' && this.open;
    if (shouldShow && !this.#dialog.open) {
      this.#viewHeader.append(this.#bar);
      this.#dialog.append(this.#listbox);
      this.#surface.showModal();
      this.#input.focus();
      this.dispatchEvent(new Event('toggle'));
    } else if (!shouldShow && this.#dialog.open) {
      this.#surface.close();
      this.#restoreView();
      queueMicrotask(() => this.#input.focus());
    } else if (!shouldShow) {
      this.#restoreView();
    }
  }

  #restoreView(): void {
    if (this.#bar.parentNode !== this.renderRoot)
      this.renderRoot.insertBefore(this.#bar, this.#dialog);
    if (this.#listbox.parentNode !== this.renderRoot)
      this.renderRoot.insertBefore(this.#listbox, this.#dialog);
  }

  #onViewClosed(): void {
    this.#restoreView();
    if (this.open) this.open = false;
    this.#input.focus();
    this.dispatchEvent(new Event('toggle'));
  }

  #closeView(): void {
    if (!this.#dialog.open) return;
    this.open = false;
    this.#restoreView();
    this.#input.focus();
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
    if (this.#resolvedView === 'full-screen' && !this.#dialog.open && !this.disabled)
      this.open = true;
  };

  #onKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'Enter' && this.#resolvedView === 'full-screen' && !this.#dialog.open) {
      event.preventDefault();
      if (!this.disabled) this.open = true;
    }
  };

  #onBarClick = (event: MouseEvent): void => {
    if (this.#dialog.open || this.#resolvedView !== 'full-screen' || this.disabled) return;
    if (event.composedPath().includes(this.#clear)) return;
    this.open = true;
  };

  #onBack = (): void => {
    this.#closeView();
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
    if (this.#dialog.open) this.#closeView();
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
