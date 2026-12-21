export interface KpziComboboxOption {
  readonly value: string;
  readonly label: string;
}
export interface KpziComboboxElements {
  readonly input: HTMLInputElement;
  readonly listbox: HTMLElement;
  readonly live: HTMLElement;
}

/** Shared APG list-autocomplete controller. It owns keyboard, ARIA, active descendant and result announcements. */
export class KpziComboboxController {
  readonly #input: HTMLInputElement;
  readonly #listbox: HTMLElement;
  readonly #live: HTMLElement;
  #options: readonly KpziComboboxOption[] = [];
  #open = false;
  #active = -1;
  constructor(elements: KpziComboboxElements) {
    this.#input = elements.input;
    this.#listbox = elements.listbox;
    this.#live = elements.live;
    this.#input.addEventListener('keydown', this.#onKeydown);
  }
  get options(): readonly KpziComboboxOption[] {
    return this.#options;
  }
  set options(value: readonly KpziComboboxOption[]) {
    this.#options = value ?? [];
    this.#active = -1;
    this.#announce();
    this.#sync();
  }
  get open(): boolean {
    return this.#open;
  }
  get activeIndex(): number {
    return this.#active;
  }
  setOpen(open: boolean): void {
    this.#open = Boolean(open && this.#options.length && !this.#input.disabled);
    if (!this.#open) this.#active = -1;
    this.#sync();
  }
  choose(index = this.#active): KpziComboboxOption | undefined {
    const option = this.#options[index];
    if (!option) return undefined;
    this.#active = index;
    this.setOpen(false);
    return option;
  }
  dispose(): void {
    this.#input.removeEventListener('keydown', this.#onKeydown);
  }
  #onKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!this.#open) this.setOpen(true);
      else this.#active = (this.#active + 1) % this.#options.length;
      this.#sync();
    } else if (event.key === 'ArrowUp' && this.#open && this.#options.length) {
      event.preventDefault();
      this.#active = (this.#active - 1 + this.#options.length) % this.#options.length;
      this.#sync();
    }
  };
  #sync(): void {
    this.#listbox.hidden = !this.#open;
    this.#input.setAttribute('aria-expanded', String(this.#open));
    const options = [...this.#listbox.querySelectorAll<HTMLElement>('[role="option"]')];
    options.forEach((option, index) =>
      option.setAttribute('aria-selected', String(index === this.#active)),
    );
    const active = options[this.#active];
    if (this.#open && active) this.#input.setAttribute('aria-activedescendant', active.id);
    else this.#input.removeAttribute('aria-activedescendant');
  }
  #announce(): void {
    this.#live.textContent = this.#options.length
      ? `${this.#options.length} suggestions`
      : 'No suggestions';
  }
}
