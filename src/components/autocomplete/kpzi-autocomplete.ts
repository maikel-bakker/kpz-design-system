import {
  FormControlController,
  KpziComboboxController,
  KpziElement,
  bool,
  setFormAttribute,
  str,
} from '../../core';
import type { KpziComboboxOption } from '../../core';
import { positionAnchor, type KpziAnchorDisposer } from '../../core/anchor';
import { autocompleteHostStyles, autocompleteStyles } from './kpzi-autocomplete.css';

/** An option supplied through the `options` property or a light-DOM `<option>`/`<kpzi-option>`. */
export interface KpziAutocompleteOption {
  readonly id?: string;
  readonly value: string;
  readonly label: string;
  readonly disabled?: boolean;
}

/**
 * The public attribute/property API of `<kpzi-autocomplete>`. The live `value` property is
 * overridden below to behave like a form control; all other properties reflect to attributes.
 */
export const autocompleteProps = {
  /** Visible label and accessible name. A placeholder is never a substitute. */
  label: str(),
  /** The selected option value, or the typed text when `free-text` is set. */
  value: str(),
  /** Form field name. */
  name: str(),
  /** Hint shown while the field is empty; it is not the accessible name. */
  placeholder: str(),
  /** Native autocomplete hint. Defaults to off to avoid browser popups over the listbox. */
  autocomplete: str('off'),
  /** Require a selected option (or non-empty text in free-text mode). */
  required: bool(),
  /** Disable the input and its options toggle. A disabled fieldset disables it too. */
  disabled: bool(),
  /** Permit values that do not match an option. */
  freeText: bool(),
  /** Whether app-supplied results are still loading. */
  loading: bool(),
  /** Name of the listbox. Defaults to "<label> suggestions". */
  suggestionsLabel: str(),
  /** Localised result-count announcement; `{count}` is replaced. */
  countText: str('{count} suggestions'),
  /** Localised empty-state and zero-result announcement. */
  noResultsText: str('No results'),
  /** Localised loading-state and loading announcement. */
  loadingText: str('Loading'),
  /** Accessible name of the button that opens all current options. */
  showOptionsLabel: str('Show options'),
  /** Validation message shown while strict-mode text has not been selected. */
  invalidText: str('Choose an option from the list.'),
  /** Helper text, hidden while `error` is set. */
  helper: str(),
  /** App-provided error message and invalid state. */
  error: str(),
};

let autocompleteId = 0;
const warnedMissingLabel = new Set<string>();

/**
 * `<kpzi-autocomplete>` is a form-associated, single-value combobox. Static light-DOM options are
 * filtered by KPZI with an accent- and case-insensitive search; assigning `options` delegates
 * filtering and async loading to the app. Strict selection is the default; set `free-text` to
 * accept arbitrary input.
 *
 * Typing never commits a strict option. Arrow keys move the active descendant, Enter or a pointer
 * commits it, Escape explicitly restores the last committed option, and blur keeps pending text
 * visible and invalid. Free-text values update as the user types. Focus stays in the input.
 *
 * @slot - Static `<option value>` or `<kpzi-option value>` records. They are data only and are not
 *   rendered; use the HTML/CSS layer with a native `<datalist>` when JavaScript is unavailable.
 * @csspart input - The native text input.
 * @csspart toggle - The button that opens all current options.
 * @csspart listbox - The suggestions listbox.
 * @fires input - The query changed, including free-text edits.
 * @fires change - A strict option was selected or free text was committed. `detail: { value, label }`.
 */
export class KpziAutocomplete extends KpziElement({
  props: autocompleteProps,
  styles: [autocompleteStyles, autocompleteHostStyles],
  shadow: { mode: 'open', delegatesFocus: true },
}) {
  static formAssociated = true;

  static {
    Object.defineProperty(this.prototype, 'value', {
      configurable: true,
      enumerable: true,
      get(this: KpziAutocomplete): string {
        return this.#value;
      },
      set(this: KpziAutocomplete, value: string | null | undefined) {
        this.#value = value == null ? '' : String(value);
        this.#queryActive = false;
        this.#showAll = false;
        this.#renderValue();
        this.#syncForm();
        this.#refreshResults();
      },
    });
  }

  readonly #internals: ElementInternals;
  readonly #form: FormControlController;
  readonly #field: HTMLDivElement;
  readonly #label: HTMLLabelElement;
  readonly #input: HTMLInputElement;
  readonly #toggle: HTMLButtonElement;
  readonly #listbox: HTMLDivElement;
  readonly #combobox: KpziComboboxController;
  readonly #observer: MutationObserver;
  #anchor: KpziAnchorDisposer | undefined;
  #value = '';
  #defaultValue: string | undefined;
  #queryActive = false;
  #showAll = false;
  #staticOptions: readonly KpziComboboxOption[] = [];
  #providedOptions: readonly KpziAutocompleteOption[] | undefined;
  #lastDispatchedValue = '';

  constructor() {
    super();
    const id = `kpzi-autocomplete-${++autocompleteId}`;

    const field = document.createElement('div');
    field.className = 'kpzi-autocomplete';
    field.setAttribute('part', 'container');

    const label = document.createElement('label');
    label.className = 'kpzi-autocomplete__label';
    label.htmlFor = `${id}-input`;
    label.setAttribute('part', 'label');

    const control = document.createElement('div');
    control.className = 'kpzi-autocomplete__control';

    const input = document.createElement('input');
    input.id = `${id}-input`;
    input.className = 'kpzi-autocomplete__input';
    input.type = 'text';
    input.autocomplete = 'off';
    input.setAttribute('part', 'input');

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'kpzi-autocomplete__toggle';
    toggle.tabIndex = -1;
    toggle.setAttribute('part', 'toggle');

    control.append(input, toggle);

    const listbox = document.createElement('div');
    listbox.id = `${id}-listbox`;
    listbox.className = 'kpzi-autocomplete__listbox';
    listbox.setAttribute('role', 'listbox');
    listbox.setAttribute('part', 'listbox');
    listbox.hidden = true;

    const live = document.createElement('div');
    live.className = 'kpzi-autocomplete__live';
    live.setAttribute('role', 'status');
    live.setAttribute('aria-live', 'polite');
    live.setAttribute('aria-atomic', 'true');

    const helper = document.createElement('div');
    helper.className = 'kpzi-autocomplete__helper';
    helper.setAttribute('part', 'helper');

    const error = document.createElement('div');
    error.className = 'kpzi-autocomplete__error';
    error.setAttribute('part', 'error');

    const source = document.createElement('slot');
    source.hidden = true;
    field.append(label, control, helper, error);
    this.renderRoot.append(field, listbox, live, source);

    this.#internals = this.attachInternals();
    this.#field = field;
    this.#label = label;
    this.#input = input;
    this.#toggle = toggle;
    this.#listbox = listbox;
    this.#form = new FormControlController(this, {
      internals: this.#internals,
      control: input,
      helper,
      error,
      label,
    });
    // While the list is open, Enter belongs to it.
    this.#form.submitOnEnter(input, () => this.#combobox.open);
    this.#combobox = new KpziComboboxController({
      input,
      listbox,
      live,
      allowEmptyOpen: true,
      openOnOptionsChange: false,
      onCommit: (option) => this.#choose(option),
      onEscapeOpen: () => this.#restoreCommittedValue(),
      onEscapeClosed: () => this.#restoreCommittedValue(),
      onOpenChange: (open) => {
        if (open) this.#syncAnchor();
        else this.#releaseAnchor();
      },
      countMessage: (count) =>
        count === 0
          ? this.loading
            ? this.loadingText
            : this.noResultsText
          : this.countText.replace('{count}', String(count)),
    });
    this.#observer = new MutationObserver(() => this.#readStaticOptions());
    input.addEventListener('input', this.#onNativeInput);
    input.addEventListener('keydown', this.#onKeydown, { capture: true });
    input.addEventListener('blur', this.#onBlur);
    input.addEventListener('change', this.#onNativeChange, { capture: true });
    toggle.addEventListener('pointerdown', this.#onTogglePointerDown);
    toggle.addEventListener('click', this.#onToggleClick);
    listbox.addEventListener('pointerdown', this.#onOptionPointerDown);
    listbox.addEventListener('click', this.#onOptionClick);

    const early = Object.getOwnPropertyDescriptor(this, 'value');
    const earlyOptions = Object.getOwnPropertyDescriptor(this, 'options');
    delete (this as { value?: unknown }).value;
    delete (this as { options?: unknown }).options;
    this.updateAll();
    this.#readStaticOptions();
    if (early) this.value = early.value as string;
    if (earlyOptions) this.options = earlyOptions.value as readonly KpziAutocompleteOption[];
  }

  /** Current app-supplied options. Setting this property delegates filtering to the app. */
  get options(): readonly KpziAutocompleteOption[] {
    return this.#providedOptions ?? this.#staticOptions;
  }

  set options(value: readonly KpziAutocompleteOption[] | null | undefined) {
    this.#providedOptions = value == null ? undefined : [...value];
    this.#renderValue();
    this.#syncForm();
    this.#refreshResults();
  }

  /** The form owner, as for native controls. */
  get form(): HTMLFormElement | null {
    return this.#form.form;
  }
  set form(id: string | null | undefined) {
    setFormAttribute(this, id);
  }

  get labels(): NodeList {
    return this.#form.labels;
  }

  get validity(): ValidityState {
    return this.#form.validity;
  }

  get validationMessage(): string {
    return this.#form.validationMessage;
  }

  get willValidate(): boolean {
    return this.#form.willValidate;
  }

  checkValidity(): boolean {
    return this.#form.checkValidity();
  }

  reportValidity(): boolean {
    return this.#form.reportValidity();
  }

  connectedCallback(): void {
    this.#defaultValue ??= this.#value;
    this.#lastDispatchedValue = this.#value;
    this.#form.connected();
    this.#observer.observe(this, {
      childList: true,
      subtree: true,
      attributes: true,
      characterData: true,
    });
    this.#readStaticOptions();
    if (!this.label && !this.#form.externalLabel && !warnedMissingLabel.has(this.localName)) {
      warnedMissingLabel.add(this.localName);
      console.warn(`<${this.localName}>: set \`label\`; a placeholder is not a label.`, this);
    }
  }

  disconnectedCallback(): void {
    this.#combobox.setOpen(false);
    this.#releaseAnchor();
    this.#observer.disconnect();
  }

  formDisabledCallback(disabled: boolean): void {
    this.#form.setFormDisabled(disabled);
    if (disabled) this.#combobox.setOpen(false);
    this.update(new Set());
  }

  formResetCallback(): void {
    this.value = this.#defaultValue ?? '';
    this.#lastDispatchedValue = this.#value;
  }

  formStateRestoreCallback(state: string | File | FormData | null): void {
    if (typeof state === 'string') this.value = state;
  }

  protected override update(changed: ReadonlySet<keyof typeof autocompleteProps>): void {
    if (changed.has('value')) {
      this.#value = this.getAttribute('value') ?? '';
      this.#queryActive = false;
      this.#showAll = false;
      this.#renderValue();
    }
    if (changed.has('freeText') && this.freeText && this.#queryActive)
      this.#value = this.#input.value;
    this.#input.disabled = this.#form.isDisabled;
    this.#input.required = this.required;
    this.#input.setAttribute('autocomplete', this.autocomplete || 'off');
    this.#input.placeholder = this.placeholder;
    this.#label.textContent = this.label;
    this.#toggle.disabled = this.#form.isDisabled;
    this.#toggle.setAttribute('aria-label', this.showOptionsLabel);
    this.#listbox.setAttribute('aria-busy', String(this.loading));
    this.#listbox.setAttribute(
      'aria-label',
      this.suggestionsLabel || (this.label ? `${this.label} suggestions` : 'Suggestions'),
    );
    this.#syncForm();
    if (this.#form.isDisabled) this.#combobox.setOpen(false);
    if (
      changed.has('loading') ||
      changed.has('loadingText') ||
      changed.has('noResultsText') ||
      changed.has('countText')
    )
      this.#refreshResults();
  }

  #readStaticOptions(): void {
    const records = [
      ...this.querySelectorAll<HTMLElement>(
        ':scope > option, :scope > kpzi-option, :scope > optgroup > option',
      ),
    ].map((element, index) => {
      const option = element as HTMLOptionElement;
      const label =
        element.getAttribute('label') ||
        (element.textContent ?? '').trim() ||
        option.value ||
        `Option ${index + 1}`;
      const value = element.getAttribute('value') ?? label;
      const slug = value.replace(/[^\p{L}\p{N}-]+/gu, '-') || String(index);
      return {
        id: `${this.#listbox.id}-${slug}-${index}`,
        value,
        label,
        disabled:
          element.hasAttribute('disabled') ||
          option.disabled ||
          Boolean(element.closest('optgroup')?.disabled),
      };
    });
    this.#staticOptions = records;
    this.#renderValue();
    this.#syncForm();
    this.#refreshResults();
  }

  #allOptions(): readonly KpziComboboxOption[] {
    return this.#providedOptions
      ? this.#providedOptions.map((option, index) => ({
          id: option.id ?? `${this.#listbox.id}-app-${index}`,
          value: option.value,
          label: option.label,
          disabled: option.disabled,
        }))
      : this.#staticOptions;
  }

  #refreshResults(): void {
    if (!this.#listbox || !this.#combobox) return;
    const all = this.#allOptions();
    const collator = new Intl.Collator(this.lang || undefined, {
      usage: 'search',
      sensitivity: 'base',
    });
    const visible =
      this.#providedOptions || this.#showAll || !this.#queryActive
        ? all
        : all.filter((option) => this.#includes(option.label, this.#input.value, collator));
    this.#listbox.replaceChildren(
      ...visible.map((option) => {
        const row = document.createElement('div');
        row.id = option.id;
        row.className = 'kpzi-autocomplete__option';
        row.setAttribute('role', 'option');
        row.textContent = option.label;
        if (option.disabled) row.setAttribute('aria-disabled', 'true');
        return row;
      }),
    );
    this.#combobox.options = visible;
    if (this.#queryActive && this.#input.matches(':focus')) this.#combobox.setOpen(true);
    this.#syncEmptyMessage(visible.length);
  }

  #syncEmptyMessage(count: number): void {
    const previous = this.#listbox.querySelector('.kpzi-autocomplete__message');
    if (count > 0) {
      previous?.remove();
      return;
    }
    const message = document.createElement('div');
    message.className = 'kpzi-autocomplete__message';
    message.setAttribute('role', 'option');
    message.setAttribute('aria-disabled', 'true');
    message.setAttribute('aria-selected', 'false');
    message.textContent = this.loading ? this.loadingText : this.noResultsText;
    this.#listbox.replaceChildren(message);
  }

  #includes(text: string, query: string, collator: Intl.Collator): boolean {
    const needle = [...query.trim()];
    if (needle.length === 0) return true;
    const characters = [...text];
    return characters.some(
      (_, index) =>
        collator.compare(characters.slice(index, index + needle.length).join(''), query.trim()) ===
        0,
    );
  }

  #onNativeInput = (): void => {
    this.#queryActive = true;
    this.#showAll = false;
    if (this.freeText) {
      this.#value = this.#input.value;
      this.#syncForm();
    } else {
      this.#syncForm();
    }
    this.#refreshResults();
  };

  #onKeydown = (event: KeyboardEvent): void => {
    if (
      event.key === 'Enter' &&
      !this.freeText &&
      this.#queryActive &&
      !this.#combobox.activeOption
    ) {
      event.preventDefault();
    }
  };

  #onBlur = (): void => {
    this.#combobox.setOpen(false);
    if (!this.freeText) {
      this.#syncForm();
      return;
    }
    if (this.#value !== this.#lastDispatchedValue) {
      this.#lastDispatchedValue = this.#value;
      this.#dispatchChange(this.#value, this.#value);
    }
  };

  #onNativeChange = (event: Event): void => {
    event.stopImmediatePropagation();
    if (!this.freeText || this.#value === this.#lastDispatchedValue) return;
    this.#lastDispatchedValue = this.#value;
    this.#dispatchChange(this.#value, this.#value);
  };

  #onTogglePointerDown = (event: PointerEvent): void => {
    event.preventDefault();
  };

  #onToggleClick = (): void => {
    if (this.#form.isDisabled) return;
    this.#showAll = true;
    this.#refreshResults();
    this.#input.focus();
    this.#combobox.setOpen(true);
  };

  #onOptionPointerDown = (event: PointerEvent): void => {
    event.preventDefault();
  };

  #onOptionClick = (event: MouseEvent): void => {
    const target = (event.target as HTMLElement).closest<HTMLElement>('[role="option"]');
    if (!target) return;
    const index = [...this.#listbox.querySelectorAll<HTMLElement>('[role="option"]')].indexOf(
      target,
    );
    this.#combobox.choose(index);
  };

  #choose(option: KpziComboboxOption): void {
    this.#queryActive = false;
    this.#showAll = false;
    this.#value = option.value;
    this.#lastDispatchedValue = this.#value;
    this.#renderValue(option.label);
    this.#syncForm();
    this.#dispatchChange(option.value, option.label);
  }

  #dispatchChange(value: string, label: string): void {
    this.dispatchEvent(
      new CustomEvent('change', {
        bubbles: true,
        composed: true,
        detail: { value, label },
      }),
    );
  }

  #restoreCommittedValue(): void {
    this.#queryActive = false;
    this.#showAll = false;
    this.#renderValue();
    this.#syncForm();
    this.#refreshResults();
  }

  #renderValue(label?: string): void {
    if (!this.#input || (this.#queryActive && label === undefined)) return;
    const option =
      this.#allOptions?.().find((candidate) => candidate.value === this.#value) ?? undefined;
    this.#input.value = label ?? option?.label ?? this.#value;
  }

  #syncForm(): void {
    if (!this.#form || !this.#input) return;
    const options = this.#allOptions();
    const selected = options.find((option) => option.value === this.#value);
    const pendingStrictText = !this.freeText && this.#queryActive;
    const invalidStrictValue = !this.freeText && !pendingStrictText && this.#value && !selected;
    const missingStrictRequired = !this.freeText && this.required && !this.#value;
    this.#input.setCustomValidity(
      pendingStrictText || invalidStrictValue || missingStrictRequired ? this.invalidText : '',
    );
    const formValue = this.#form.isDisabled
      ? null
      : this.freeText
        ? this.#value || null
        : pendingStrictText || !selected
          ? null
          : this.#value || null;
    this.#form.setFormValue(formValue, this.#value);
    const validationError =
      !this.#form.isDisabled && (pendingStrictText || invalidStrictValue)
        ? this.invalidText
        : this.error;
    this.#form.sync({ helper: this.helper, error: validationError });
    if (missingStrictRequired && !this.#form.isDisabled) {
      const flags: ValidityStateFlags = { valueMissing: true };
      if (validationError) flags.customError = true;
      this.#internals.setValidity(flags, validationError || this.invalidText, this.#input);
    }
  }

  #syncAnchor(): void {
    if (!this.#combobox.open) return;
    const width = this.#field.getBoundingClientRect().width;
    this.#listbox.style.inlineSize = `${width}px`;
    this.#anchor ??= positionAnchor(this.#field, this.#listbox, {
      placement: 'block-end-start',
      offset: '4px',
    });
  }

  #releaseAnchor(): void {
    this.#anchor?.();
    this.#anchor = undefined;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-autocomplete': KpziAutocomplete;
  }
}
