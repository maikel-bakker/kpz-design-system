import { KpziElement, bool, str } from '../../core';
import { segmentedButtonStyles } from './kpzi-segmented-button.css';

export const segmentProps = {
  value: str(),
  label: str(),
  icon: str(),
  selected: bool(),
  disabled: bool(),
};

export type SegmentMode = 'single' | 'multiple';

/** One native radio or checkbox option managed by `<kpzi-segmented-button>`. */
export class KpziSegment extends KpziElement({
  props: segmentProps,
  styles: [segmentedButtonStyles],
  shadow: { mode: 'open', delegatesFocus: true },
}) {
  readonly #input: HTMLInputElement;
  readonly #row: HTMLLabelElement;
  readonly #label: HTMLSpanElement;
  readonly #icon: HTMLSpanElement;
  readonly #check: HTMLSpanElement;
  #mode: SegmentMode = 'single';
  #groupDisabled = false;
  #tabbable = true;
  #userInputHandler: (() => void) | undefined;

  constructor() {
    super();
    const row = document.createElement('label');
    row.className = 'kpzi-segmented-button__segment';
    const input = document.createElement('input');
    input.className = 'kpzi-segmented-button__input';
    const icon = document.createElement('span');
    icon.className = 'kpzi-segmented-button__icon';
    icon.setAttribute('aria-hidden', 'true');
    const check = document.createElement('span');
    check.className = 'kpzi-segmented-button__check';
    check.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span');
    label.className = 'kpzi-segmented-button__label';
    row.append(input, icon, check, label);
    this.renderRoot.append(row);
    this.#input = input;
    this.#row = row;
    this.#label = label;
    this.#icon = icon;
    this.#check = check;
    input.addEventListener('input', this.#onInput);
    this.updateAll();
  }

  get control(): HTMLInputElement {
    return this.#input;
  }
  get row(): HTMLLabelElement {
    return this.#row;
  }

  setGroupState(mode: SegmentMode, tabbable: boolean, groupDisabled: boolean): void {
    this.#mode = mode;
    this.#tabbable = tabbable;
    this.#groupDisabled = groupDisabled;
    this.update();
  }

  focusControl(): void {
    this.#input.focus();
  }

  setUserInputHandler(handler: () => void): void {
    this.#userInputHandler = handler;
  }

  protected override update(): void {
    const input = this.#input;
    input.type = this.#mode === 'multiple' ? 'checkbox' : 'radio';
    input.checked = this.selected;
    input.disabled = this.disabled || this.#groupDisabled;
    input.tabIndex = this.#tabbable ? 0 : -1;
    input.value = this.value || 'on';
    input.setAttribute('aria-label', this.label || this.textLabel);
    this.#row.setAttribute('aria-checked', String(this.selected));
    this.#row.setAttribute('aria-disabled', String(input.disabled));
    this.#label.textContent = this.textLabel;
    this.#icon.textContent = this.icon;
    this.#icon.hidden = !this.icon || this.selected;
    this.#check.textContent = this.selected ? '✓' : '';
    this.#check.hidden = !this.selected;
  }

  private get textLabel(): string {
    return this.label || this.textContent.trim();
  }

  #onInput = (event: Event): void => {
    event.stopPropagation();
    this.selected = this.#input.checked;
    this.#userInputHandler?.();
    const group = this.closest<
      HTMLElement & { handleSegmentInput?: (segment: KpziSegment) => void }
    >('kpzi-segmented-button');
    group?.handleSegmentInput?.(this);
    document.dispatchEvent(new CustomEvent('kpzi-segment-user-input', { detail: this }));
  };
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-segment': KpziSegment;
  }
}
