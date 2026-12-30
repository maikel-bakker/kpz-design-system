import { KpziElement, bool, oneOf, str } from '../../core';
import '../icon';
import '../../icons/check';
import '../../icons/close';
import { CHIP_TYPES, chipHostStyles, chipStyles } from './kpzi-chip.css';

export type KpziChipType = (typeof CHIP_TYPES)[number];
export const KPZI_CHIP_DEFAULT_TYPE: KpziChipType = 'assist';

export const chipProps = {
  type: oneOf(CHIP_TYPES, KPZI_CHIP_DEFAULT_TYPE),
  label: str(),
  selected: bool(),
  disabled: bool(),
  value: str(),
  removeLabel: str(),
};

/** A compact assist action, filter toggle, or removable input value. */
export class KpziChip extends KpziElement({
  props: chipProps,
  styles: [chipStyles, chipHostStyles],
  shadow: { mode: 'open', delegatesFocus: true },
}) {
  readonly #control: HTMLButtonElement;
  readonly #label: HTMLSpanElement;
  readonly #icon: HTMLSpanElement;
  readonly #iconSlot: HTMLSlotElement;
  readonly #check: HTMLSpanElement;
  readonly #remove: HTMLButtonElement;
  #managedRole: 'radio' | null = null;

  constructor() {
    super();
    const control = document.createElement('button');
    control.type = 'button';
    control.setAttribute('part', 'chip');
    const icon = document.createElement('span');
    icon.className = 'kpzi-chip__icon';
    icon.setAttribute('aria-hidden', 'true');
    const iconSlot = document.createElement('slot');
    iconSlot.name = 'icon';
    icon.append(iconSlot);
    const check = document.createElement('span');
    check.className = 'kpzi-chip__check';
    check.setAttribute('aria-hidden', 'true');
    const checkIcon = document.createElement('kpzi-icon');
    checkIcon.name = 'check';
    checkIcon.size = 'sm';
    check.append(checkIcon);
    const label = document.createElement('span');
    label.className = 'kpzi-chip__label';
    label.setAttribute('part', 'label');
    control.append(icon, check, label);
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'kpzi-chip__remove';
    remove.setAttribute('part', 'remove');
    remove.setAttribute('aria-hidden', 'true');
    const removeIcon = document.createElement('kpzi-icon');
    removeIcon.name = 'close';
    removeIcon.size = 'sm';
    removeIcon.setAttribute('aria-hidden', 'true');
    remove.append(removeIcon);
    this.renderRoot.append(control, remove);
    this.#control = control;
    this.#label = label;
    this.#icon = icon;
    this.#iconSlot = iconSlot;
    this.#check = check;
    this.#remove = remove;
    this.addEventListener('click', this.#onClickCapture, { capture: true });
    iconSlot.addEventListener('slotchange', this.#syncIcon);
    control.addEventListener('click', this.#onControlClick);
    remove.addEventListener('click', this.#onRemoveClick);
    this.updateAll();
  }

  setSelectionRole(role: 'radio' | null): void {
    this.#managedRole = role;
    this.update();
  }
  focusControl(): void {
    this.#control.focus();
  }
  get #isDisabled(): boolean {
    return this.disabled;
  }

  protected override update(): void {
    const type = this.type;
    this.#control.className = `kpzi-chip kpzi-chip--${type}`;
    this.#control.disabled = this.#isDisabled;
    if (this.label) this.#control.setAttribute('aria-label', this.label);
    else {
      this.#control.removeAttribute('aria-label');
      if (!warnedMissingLabel.has(this.localName)) {
        warnedMissingLabel.add(this.localName);
        console.warn('<kpzi-chip> needs a `label` for an accessible name.', this);
      }
    }
    if (type === 'filter' && this.#managedRole === 'radio') {
      this.#control.setAttribute('role', 'radio');
      this.#control.setAttribute('aria-checked', String(this.selected));
      this.#control.removeAttribute('aria-pressed');
    } else if (type === 'filter') {
      this.#control.removeAttribute('role');
      this.#control.setAttribute('aria-pressed', String(this.selected));
      this.#control.removeAttribute('aria-checked');
    } else {
      this.#control.removeAttribute('role');
      this.#control.removeAttribute('aria-pressed');
      this.#control.removeAttribute('aria-checked');
    }
    this.#label.textContent = this.label;
    this.#syncIcon();
    this.#check.hidden = type !== 'filter' || !this.selected;
    this.#remove.hidden = type !== 'input';
    this.#remove.disabled = this.#isDisabled;
    this.#remove.removeAttribute('aria-hidden');
    const removeLabel = this.removeLabel || (this.label ? `Remove ${this.label}` : '');
    if (removeLabel) this.#remove.setAttribute('aria-label', removeLabel);
    else this.#remove.removeAttribute('aria-label');
  }

  /** Without an icon there is no room for one; a selected filter shows its check mark instead. */
  #syncIcon = (): void => {
    this.#icon.hidden =
      (this.type === 'filter' && this.selected) || this.#iconSlot.assignedElements().length === 0;
  };

  #onClickCapture = (event: MouseEvent): void => {
    if (!this.#isDisabled) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  };

  #onControlClick = (event: MouseEvent): void => {
    if (this.#isDisabled || this.type !== 'filter' || event.defaultPrevented) return;
    this.selected = !this.selected;
    this.dispatchEvent(new Event('change', { bubbles: true }));
  };

  #onRemoveClick = (event: MouseEvent): void => {
    event.stopPropagation();
    if (this.#isDisabled) return;
    const remove = new CustomEvent('remove', {
      bubbles: true,
      cancelable: true,
      detail: { label: this.label, value: this.value },
    });
    if (this.dispatchEvent(remove)) this.#removeSelf();
  };

  #removeSelf(): void {
    const parent = this.parentElement;
    const siblings = parent ? [...parent.querySelectorAll<KpziChip>('kpzi-chip')] : [];
    const index = siblings.indexOf(this);
    const next = siblings[index + 1] ?? siblings[index - 1];
    this.remove();
    next?.focusControl();
  }
}

const warnedMissingLabel = new Set<string>();

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-chip': KpziChip;
  }
}
