import { KpziElement, bool, oneOf, str } from '../../core';
import { CHIP_SELECTIONS, chipSetHostStyles, chipStyles } from './kpzi-chip.css';
import type { KpziChip } from './kpzi-chip';

export type KpziChipSelection = (typeof CHIP_SELECTIONS)[number];
export const KPZI_CHIP_DEFAULT_SELECTION: KpziChipSelection = 'multiple';

export const chipSetProps = {
  label: str(),
  selection: oneOf(CHIP_SELECTIONS, KPZI_CHIP_DEFAULT_SELECTION),
  scroll: bool(),
  value: str(),
};

/** Groups chips, optionally applying single-selection radio semantics. */
export class KpziChipSet extends KpziElement({
  props: chipSetProps,
  styles: [chipStyles, chipSetHostStyles],
  shadow: { mode: 'open', delegatesFocus: true },
}) {
  readonly #group: HTMLDivElement;
  readonly #slot: HTMLSlotElement;
  readonly #boundChipRoots = new WeakSet<ShadowRoot>();

  constructor() {
    super();
    const group = document.createElement('div');
    group.setAttribute('part', 'group');
    const slot = document.createElement('slot');
    group.append(slot);
    this.renderRoot.append(group);
    this.#group = group;
    this.#slot = slot;
    slot.addEventListener('slotchange', this.#sync);
    this.addEventListener('change', this.#onChange);
    this.addEventListener('keydown', this.#onKeyDown, { capture: true });
    this.updateAll();
  }

  get chips(): KpziChip[] {
    return this.#slot
      .assignedElements({ flatten: true })
      .filter((e): e is KpziChip => e.localName === 'kpzi-chip');
  }

  protected override update(): void {
    this.#sync();
  }

  #sync = (): void => {
    this.#group.className = `kpzi-chip-set${this.hasAttribute('scroll') ? ' kpzi-chip-set--scroll' : ''}`;
    this.#group.setAttribute('role', this.selection === 'single' ? 'radiogroup' : 'group');
    if (this.label) this.#group.setAttribute('aria-label', this.label);
    else this.#group.removeAttribute('aria-label');
    for (const chip of this.chips) {
      if (chip.shadowRoot && !this.#boundChipRoots.has(chip.shadowRoot)) {
        chip.shadowRoot.addEventListener('keydown', this.#onKeyDown as EventListener);
        this.#boundChipRoots.add(chip.shadowRoot);
      }
      chip.setSelectionRole(this.selection === 'single' && chip.type === 'filter' ? 'radio' : null);
      chip.tabIndex = chip.disabled ? -1 : 0;
    }
    if (this.selection === 'single') this.#enforceSingle();
  };

  #enforceSingle(): void {
    const selected = this.chips.filter((chip) => chip.type === 'filter' && chip.selected);
    for (const chip of selected.slice(1)) chip.selected = false;
  }

  #onChange = (event: Event): void => {
    const chip = event.target;
    if (!(chip instanceof HTMLElement) || chip.localName !== 'kpzi-chip') return;
    const changed = chip as KpziChip;
    if (this.selection === 'single' && changed.type === 'filter' && changed.selected) {
      for (const other of this.chips)
        if (other !== changed && other.type === 'filter') other.selected = false;
    }
    this.#sync();
    this.dispatchEvent(new Event('change', { bubbles: true }));
  };

  #onKeyDown = (event: KeyboardEvent): void => {
    if (
      this.selection !== 'single' ||
      !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)
    )
      return;
    const current = event
      .composedPath()
      .find(
        (node): node is KpziChip =>
          typeof node === 'object' &&
          node !== null &&
          'localName' in node &&
          node.localName === 'kpzi-chip',
      );
    if (!current) return;
    const enabled = this.chips.filter((chip) => chip.type === 'filter' && !chip.disabled);
    const index = enabled.indexOf(current);
    if (index < 0) return;
    const rtl = getComputedStyle(this).direction === 'rtl';
    const forward =
      event.key === 'ArrowDown' ||
      (event.key === 'ArrowRight' && !rtl) ||
      (event.key === 'ArrowLeft' && rtl);
    const next = enabled[(index + (forward ? 1 : -1) + enabled.length) % enabled.length];
    event.preventDefault();
    next.selected = true;
    current.selected = false;
    next.focusControl();
    next.dispatchEvent(new Event('change', { bubbles: true }));
  };
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-chip-set': KpziChipSet;
  }
}
