import { KpziComboboxController, KpziElement, bool, oneOf, str } from '../../core';
import { positionAnchor, type KpziAnchorDisposer } from '../../core/anchor';
import { SEARCH_VARIANTS, searchHostStyles, searchStyles } from './kpzi-search.css';

export interface KpziSearchSuggestion {
  value: string;
  label: string;
}
export type KpziSearchVariant = (typeof SEARCH_VARIANTS)[number];
export const KPZI_SEARCH_DEFAULT_VARIANT: KpziSearchVariant = 'default';
export const searchProps = {
  variant: oneOf(SEARCH_VARIANTS, KPZI_SEARCH_DEFAULT_VARIANT),
  label: str(),
  placeholder: str(),
  value: str(),
  name: str('q'),
  disabled: bool(),
};

let searchId = 0;
const searchPath =
  'M9.5 3a6.5 6.5 0 1 0 4.08 11.56l4.43 4.43 1.41-1.41-4.43-4.43A6.5 6.5 0 0 0 9.5 3Zm0 2a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Z';

/** `<kpzi-search>` is a named search landmark with a manual-selection combobox and anchored listbox. */
export class KpziSearch extends KpziElement({
  props: searchProps,
  styles: [searchStyles, searchHostStyles],
  shadow: { mode: 'open', delegatesFocus: true },
}) {
  static formAssociated = true;
  static {
    Object.defineProperty(this.prototype, 'value', {
      configurable: true,
      enumerable: true,
      get(this: KpziSearch) {
        return this.#input.value;
      },
      set(this: KpziSearch, value: string | null | undefined) {
        this.#input.value = value ?? '';
        this.#syncForm();
        this.#updateClear();
      },
    });
  }
  readonly #internals = this.attachInternals();
  readonly #input: HTMLInputElement;
  readonly #bar: HTMLLabelElement;
  readonly #clear: HTMLButtonElement;
  readonly #listbox: HTMLDivElement;
  readonly #combobox: KpziComboboxController;
  #anchor: KpziAnchorDisposer | undefined;
  #suggestions: readonly KpziSearchSuggestion[] = [];

  constructor() {
    super();
    const id = `kpzi-search-${++searchId}`;
    const bar = document.createElement('label');
    bar.className = 'kpzi-search__bar';
    const icon = document.createElement('span');
    icon.className = 'kpzi-search__icon';
    icon.setAttribute('aria-hidden', 'true');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', searchPath);
    svg.append(path);
    icon.append(svg);
    const input = document.createElement('input');
    input.className = 'kpzi-search__input';
    input.type = 'search';
    input.id = id;
    input.setAttribute('part', 'input');
    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-autocomplete', 'list');
    const clear = document.createElement('button');
    clear.type = 'button';
    clear.className = 'kpzi-search__clear';
    clear.setAttribute('aria-label', 'Clear search');
    clear.textContent = '×';
    clear.hidden = true;
    const trailing = document.createElement('slot');
    trailing.name = 'trailing';
    trailing.className = 'kpzi-search__trailing';
    bar.append(icon, input, clear, trailing);
    const listbox = document.createElement('div');
    listbox.className = 'kpzi-search__suggestions';
    listbox.id = `${id}-suggestions`;
    listbox.setAttribute('role', 'listbox');
    listbox.setAttribute('aria-label', 'Search suggestions');
    listbox.hidden = true;
    listbox.setAttribute('part', 'suggestions');
    const live = document.createElement('div');
    live.className = 'kpzi-search__live';
    live.setAttribute('role', 'status');
    live.setAttribute('aria-live', 'polite');
    live.setAttribute('aria-atomic', 'true');
    this.renderRoot.append(bar, listbox, live);
    this.#input = input;
    this.#bar = bar;
    this.#clear = clear;
    this.#listbox = listbox;
    this.#combobox = new KpziComboboxController({ input, listbox, live });
    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-autocomplete', 'list');
    input.setAttribute('aria-expanded', 'false');
    input.setAttribute('aria-controls', listbox.id);
    input.addEventListener('input', this.#onInput);
    input.addEventListener('keydown', this.#onKeydown);
    clear.addEventListener('click', this.#onClear);
    listbox.addEventListener('click', this.#onSuggestionClick);
    this.updateAll();
  }
  get suggestions(): readonly KpziSearchSuggestion[] {
    return this.#suggestions;
  }
  set suggestions(value: readonly KpziSearchSuggestion[]) {
    this.#suggestions = value ?? [];
    this.#renderSuggestions();
    this.#combobox.options = this.#suggestions;
  }
  get input(): HTMLInputElement {
    return this.#input;
  }
  connectedCallback(): void {
    this.#internals.role = 'search';
    this.#syncForm();
  }
  disconnectedCallback(): void {
    this.#combobox.dispose();
    this.#anchor?.();
    this.#anchor = undefined;
  }
  protected override update(): void {
    this.#input.disabled = this.disabled;
    this.#input.placeholder = this.placeholder;
    this.#input.name = this.name || 'q';
    this.#input.setAttribute('aria-label', this.label || 'Search');
    this.#internals.ariaLabel = this.label || 'Search';
    this.#bar.className = `kpzi-search__bar kpzi-search--${this.variant}`;
    if (this.hasAttribute('value')) this.#input.value = this.getAttribute('value') ?? '';
    this.#updateClear();
    this.#syncForm();
  }
  #syncForm(): void {
    this.#internals.setFormValue(this.disabled ? null : this.#input.value);
  }
  #updateClear(): void {
    this.#clear.hidden = !this.#input.value || this.disabled;
  }
  #renderSuggestions(): void {
    this.#listbox.replaceChildren(
      ...this.#suggestions.map((suggestion, index) => {
        const option = document.createElement('button');
        option.type = 'button';
        option.className = 'kpzi-search__suggestion';
        option.dataset.index = String(index);
        option.id = `${this.#listbox.id}-option-${index}`;
        option.textContent = suggestion.label;
        option.setAttribute('role', 'option');
        return option;
      }),
    );
    if (this.#combobox.open) this.#ensureAnchor();
  }
  #onInput = (): void => {
    this.#syncForm();
    this.#updateClear();
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this.#combobox.setOpen(this.#suggestions.length > 0);
    if (this.#combobox.open) this.#ensureAnchor();
  };
  #onKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'Enter') {
      const option = this.#combobox.choose();
      if (option) {
        event.preventDefault();
        this.#choose(option);
      } else this.#emitSearch();
    } else if (event.key === 'Escape' && this.#combobox.open) {
      event.preventDefault();
      this.#combobox.setOpen(false);
    } else if (event.key === 'Escape' && !this.#combobox.open && this.#input.value) {
      event.preventDefault();
      this.#clearValue();
    } else if (event.key === 'Tab') this.#combobox.setOpen(false);
    if (this.#combobox.open) this.#ensureAnchor();
  };
  #onClear = (): void => {
    this.#clearValue();
    this.#input.focus();
  };
  #onSuggestionClick = (event: MouseEvent): void => {
    const target = (event.target as HTMLElement).closest<HTMLElement>('[role="option"]');
    if (!target) return;
    const index = [...this.#listbox.querySelectorAll('[role="option"]')].indexOf(target);
    const option = this.#combobox.choose(index);
    if (option) {
      this.#input.focus();
      this.#choose(option);
    }
  };
  #clearValue = (): void => {
    this.#input.value = '';
    this.#syncForm();
    this.#updateClear();
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  };
  #choose = (item: { value: string; label: string }): void => {
    this.#input.value = item.value;
    this.#syncForm();
    this.#updateClear();
    this.dispatchEvent(
      new CustomEvent('change', {
        bubbles: true,
        composed: true,
        detail: { value: item.value, label: item.label },
      }),
    );
  };
  #emitSearch = (): void => {
    this.dispatchEvent(
      new CustomEvent('search', {
        bubbles: true,
        composed: true,
        detail: { query: this.#input.value },
      }),
    );
  };
  #ensureAnchor(): void {
    this.#anchor ??= positionAnchor(this.#input, this.#listbox, {
      placement: 'block-end-start',
      offset: '4px',
    });
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-search': KpziSearch;
  }
}
