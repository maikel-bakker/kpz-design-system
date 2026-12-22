import { KpziElement, RovingFocusController, bool, oneOf, str } from '../../core';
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
  readonly #roving = new RovingFocusController({
    items: () => this.chips.filter((chip) => chip.type === 'filter'),
    orientation: 'both',
    homeEnd: false,
    skip: (chip) => chip.disabled,
    onMove: (next, _index, event) => {
      const current = event
        .composedPath()
        .find((node): node is KpziChip => this.chips.some((chip) => chip === node));
      if (!current) return;
      next.selected = true;
      current.selected = false;
      next.focusControl();
      next.dispatchEvent(new Event('change', { bubbles: true }));
    },
  });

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
    this.addEventListener('keydown', this.#onKeyDown);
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
    const filters = this.chips.filter((chip) => chip.type === 'filter' && !chip.disabled);
    const selected =
      this.selection === 'single'
        ? (filters.find((chip) => chip.value === this.value) ??
          filters.find((chip) => chip.selected) ??
          filters[0])
        : undefined;
    if (this.selection === 'single') {
      for (const chip of filters) chip.selected = chip === selected;
      this.value = selected?.value ?? '';
    } else if (this.selection === 'multiple' && this.value) {
      const values = new Set(this.value.split(/\s+/));
      for (const chip of filters) chip.selected = values.has(chip.value);
      this.value = filters
        .filter((chip) => chip.selected)
        .map((chip) => chip.value)
        .join(' ');
    }
    for (const chip of this.chips) {
      chip.setSelectionRole(this.selection === 'single' && chip.type === 'filter' ? 'radio' : null);
      chip.tabIndex =
        chip.disabled ||
        (this.selection === 'single' && chip.type === 'filter' && chip !== selected)
          ? -1
          : 0;
    }
  };

  #onChange = (event: Event): void => {
    const chip = event.target;
    if (!(chip instanceof HTMLElement) || chip.localName !== 'kpzi-chip') return;
    const changed = chip as KpziChip;
    if (this.selection === 'single' && changed.type === 'filter' && changed.selected) {
      for (const other of this.chips)
        if (other !== changed && other.type === 'filter') other.selected = false;
    }
    if (this.selection === 'single' && changed.type === 'filter') this.value = changed.value;
    if (this.selection === 'multiple') {
      this.value = this.chips
        .filter((candidate) => candidate.type === 'filter' && candidate.selected)
        .map((candidate) => candidate.value)
        .join(' ');
    }
    this.#sync();
  };

  #onKeyDown = (event: KeyboardEvent): void => {
    if (this.selection !== 'single') return;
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
    this.#roving.handle(event, current);
  };
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-chip-set': KpziChipSet;
  }
}
