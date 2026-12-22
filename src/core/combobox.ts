/**
 * The shared combobox controller: APG list autocomplete with manual selection (#158; the contract
 * is in `.agents/design-system/iteration-6-decisions.md`).
 *
 * The host owns the input, renders the listbox and its `role="option"` children (in the order of
 * `options`, each with a stable id, `aria-disabled="true"` when disabled) and supplies the options
 * as it fetches them. The controller owns the combobox state and ARIA (`aria-expanded`,
 * `aria-activedescendant`, `aria-selected`), the keyboard model and one polite announcement of the
 * result count. Focus stays in the input; typing never commits an option.
 */

export interface KpziComboboxOption {
  /** Stable id of the rendered option, unique in the listbox. */
  readonly id: string;
  readonly value: string;
  readonly label: string;
  /** Exposed as disabled; can't become active or be committed. */
  readonly disabled?: boolean;
}

export interface KpziComboboxConfig {
  readonly input: HTMLInputElement;
  readonly listbox: HTMLElement;
  /** A polite live region (`role="status"`) the controller writes the result count to. */
  readonly live: HTMLElement;
  /** An option was committed: Enter on the active option, or `choose()`. */
  readonly onCommit?: (option: KpziComboboxOption) => void;
  /** Enter with no active option: submit the typed query. */
  readonly onSubmit?: (query: string) => void;
  /** Escape while the list is already closed (a search field clears itself here). */
  readonly onEscapeClosed?: () => void;
  /** Escape while the list is open (a strict autocomplete restores its committed value here). */
  readonly onEscapeOpen?: () => void;
  /** The list opened or closed (the host positions the popup here). */
  readonly onOpenChange?: (open: boolean) => void;
  /** The announced message for a settled result count. The host localises it. */
  readonly countMessage?: (count: number) => string;
  /** Quiet period before a result count is announced, in ms. Default 300. */
  readonly announceDelay?: number;
  /** Keep the listbox open for host-rendered loading or empty states when there are no options. */
  readonly allowEmptyOpen?: boolean;
  /** Let the host decide when replacement options should open the list. Defaults to true. */
  readonly openOnOptionsChange?: boolean;
}

const defaultCountMessage = (count: number): string =>
  count === 0 ? 'No suggestions' : count === 1 ? '1 suggestion' : `${count} suggestions`;

export class KpziComboboxController {
  readonly #input: HTMLInputElement;
  readonly #listbox: HTMLElement;
  readonly #live: HTMLElement;
  readonly #config: KpziComboboxConfig;
  #options: readonly KpziComboboxOption[] = [];
  #open = false;
  #active = -1;
  #timer: ReturnType<typeof setTimeout> | undefined;
  #announced = '';

  constructor(config: KpziComboboxConfig) {
    this.#config = config;
    this.#input = config.input;
    this.#listbox = config.listbox;
    this.#live = config.live;
    this.#input.setAttribute('role', 'combobox');
    this.#input.setAttribute('aria-autocomplete', 'list');
    if (this.#listbox.id) this.#input.setAttribute('aria-controls', this.#listbox.id);
    this.#input.addEventListener('keydown', this.#onKeydown);
    this.#sync();
  }

  get options(): readonly KpziComboboxOption[] {
    return this.#options;
  }

  /**
   * Replaces the result set (call it after rendering the new options). While the user is in the
   * input with a query, the list opens on a non-empty result and closes on an empty one, and the
   * settled count is announced.
   */
  set options(value: readonly KpziComboboxOption[]) {
    this.#options = value ?? [];
    this.#active = -1;
    const engaged = this.#isFocused() && this.#input.value !== '';
    if (engaged && this.#config.openOnOptionsChange !== false)
      this.#setOpen(this.#options.length > 0 || this.#allowsEmptyOpen());
    else if (!this.#options.length) this.#setOpen(false);
    else this.#sync();
    if (engaged) this.#scheduleAnnouncement();
  }

  get open(): boolean {
    return this.#open;
  }

  get activeIndex(): number {
    return this.#active;
  }

  get activeOption(): KpziComboboxOption | undefined {
    return this.#options[this.#active];
  }

  /** Opens the list if it has options (and the input is enabled), or closes it. */
  setOpen(open: boolean): void {
    const wasOpen = this.#open;
    this.#setOpen(open);
    if (open && !wasOpen && this.#open) this.#scheduleAnnouncement();
  }

  /** Commits the option at `index` (a click on it): closes the list and calls `onCommit`. */
  choose(index = this.#active): KpziComboboxOption | undefined {
    const option = this.#options[index];
    if (!option || option.disabled) return undefined;
    this.#setOpen(false);
    this.#config.onCommit?.(option);
    return option;
  }

  dispose(): void {
    this.#input.removeEventListener('keydown', this.#onKeydown);
    clearTimeout(this.#timer);
  }

  #isFocused(): boolean {
    return this.#input.matches(':focus');
  }

  #setOpen(open: boolean): void {
    const next = Boolean(
      open && (this.#options.length > 0 || this.#allowsEmptyOpen()) && !this.#input.disabled,
    );
    if (!next) {
      this.#active = -1;
      // The count belongs to an open list: clear it, so a closed list says nothing.
      clearTimeout(this.#timer);
      this.#timer = undefined;
      this.#announced = '';
      this.#live.textContent = '';
    }
    const changed = next !== this.#open;
    this.#open = next;
    this.#sync();
    if (changed) this.#config.onOpenChange?.(next);
  }

  /** The next enabled option from `from` in `direction`, wrapping; -1 when there is none. */
  #step(from: number, direction: 1 | -1): number {
    const count = this.#options.length;
    for (let offset = 1; offset <= count; offset++) {
      const index = (((from + direction * offset) % count) + count) % count;
      if (!this.#options[index]?.disabled) return index;
    }
    return -1;
  }

  #onKeydown = (event: KeyboardEvent): void => {
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        if (!this.#options.length) return;
        event.preventDefault();
        const direction = event.key === 'ArrowDown' ? 1 : -1;
        if (!this.#open) {
          this.#setOpen(true);
          this.#scheduleAnnouncement();
          if (direction === -1) this.#active = this.#step(0, -1);
        } else {
          const from = this.#active < 0 ? (direction === 1 ? -1 : 0) : this.#active;
          this.#active = this.#step(from, direction);
        }
        this.#sync();
        break;
      }
      case 'Enter': {
        const option = this.#open ? this.activeOption : undefined;
        if (option) {
          event.preventDefault();
          this.choose(this.#active);
        } else {
          this.#setOpen(false);
          this.#config.onSubmit?.(this.#input.value);
        }
        break;
      }
      case 'Escape':
        if (this.#open) {
          event.preventDefault();
          this.#setOpen(false);
          this.#config.onEscapeOpen?.();
        } else if (this.#config.onEscapeClosed) {
          event.preventDefault();
          this.#config.onEscapeClosed();
        }
        break;
      case 'Tab':
        this.#setOpen(false);
        break;
    }
  };

  #allowsEmptyOpen(): boolean {
    return this.#config.allowEmptyOpen === true;
  }

  #sync(): void {
    this.#listbox.hidden = !this.#open;
    this.#input.setAttribute('aria-expanded', String(this.#open));
    const rendered = [...this.#listbox.querySelectorAll<HTMLElement>('[role="option"]')];
    rendered.forEach((element, index) => {
      if (!this.#options[index]) return;
      element.setAttribute('aria-selected', String(index === this.#active));
      if (this.#options[index]?.disabled) element.setAttribute('aria-disabled', 'true');
      else element.removeAttribute('aria-disabled');
    });
    const active = this.#open ? rendered[this.#active] : undefined;
    if (active) {
      this.#input.setAttribute('aria-activedescendant', active.id);
      active.scrollIntoView?.({ block: 'nearest' });
    } else this.#input.removeAttribute('aria-activedescendant');
  }

  /** Announces the settled count after a quiet period, and never the same message twice in a row. */
  #scheduleAnnouncement(): void {
    clearTimeout(this.#timer);
    this.#timer = setTimeout(() => {
      this.#timer = undefined;
      const message = (this.#config.countMessage ?? defaultCountMessage)(this.#options.length);
      if (message === this.#announced) return;
      this.#announced = message;
      this.#live.textContent = message;
    }, this.#config.announceDelay ?? 300);
  }
}
