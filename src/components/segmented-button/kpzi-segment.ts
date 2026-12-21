import '../icon';
import '../../icons/check';
import { KpziElement, bool, str } from '../../core';
import { segmentHostStyles, segmentedButtonStyles } from './kpzi-segmented-button.css';
import {
  KPZI_SEGMENTED_BUTTON_TAG,
  applySegmentState,
  segmentChanged,
  segmentControl,
  segmentInputByUser,
} from './segment-internals';
import type { SegmentGroupLink, SegmentGroupState, SegmentLink } from './segment-internals';

export const segmentProps = {
  /** Submitted under the group's `name` when selected. Default `on`. */
  value: str(),
  /** The segment's name, when its text content isn't the label (an icon-only segment). */
  label: str(),
  /**
   * A leading icon: a registered icon name (import its module, `@kpzi/design-system/icons/<name>`).
   * The check icon replaces it while the segment is selected.
   */
  icon: str(),
  /**
   * Selected. Reflects the group's selection. Set from code, it selects the segment (single-select:
   * in place of the current one); before the group connects, it sets the initial value.
   */
  selected: bool(),
  disabled: bool(),
};

const STANDALONE: SegmentGroupState = {
  mode: 'single',
  selected: false,
  groupDisabled: false,
  tabbable: true,
  position: 0,
  size: 0,
};

/**
 * `<kpzi-segment>`: one option of a `<kpzi-segmented-button>`, a native radio (single-select) or
 * checkbox (multiple). The group owns its state; the segment renders it and reports the user's
 * input to the group.
 *
 * @slot - The label text.
 * @csspart segment - The `<label class="kpzi-segmented-button__segment">`.
 */
export class KpziSegment
  extends KpziElement({
    props: segmentProps,
    styles: [segmentedButtonStyles, segmentHostStyles],
    shadow: { mode: 'open', delegatesFocus: true },
  })
  implements SegmentLink
{
  readonly #input: HTMLInputElement;
  readonly #row: HTMLLabelElement;
  readonly #icon: HTMLElement;
  readonly #fallback: Text;
  #group: (HTMLElement & SegmentGroupLink) | null = null;
  #state: SegmentGroupState = STANDALONE;
  #applying = false;

  constructor() {
    super();
    const row = document.createElement('label');
    row.className = 'kpzi-segmented-button__segment';
    row.setAttribute('part', 'segment');
    const input = document.createElement('input');
    input.className = 'kpzi-segmented-button__input';
    const check = document.createElement('kpzi-icon');
    check.className = 'kpzi-segmented-button__check';
    check.setAttribute('name', 'check');
    check.setAttribute('size', 'sm');
    const icon = document.createElement('kpzi-icon');
    icon.className = 'kpzi-segmented-button__icon';
    icon.setAttribute('size', 'sm');
    const label = document.createElement('span');
    label.className = 'kpzi-segmented-button__label';
    const slot = document.createElement('slot');
    const fallback = document.createTextNode('');
    slot.append(fallback);
    label.append(slot);
    row.append(input, check, label);
    this.renderRoot.append(row);
    this.#input = input;
    this.#row = row;
    this.#icon = icon;
    this.#fallback = fallback;

    // One event path: the native input reports to the group, which sets the state and fires the
    // host's `input` and `change`. The inner events don't leave the segment.
    input.addEventListener('input', (event) => {
      event.stopPropagation();
      if (this.#group) this.#group[segmentInputByUser](this, input.checked);
      else this.selected = input.checked;
    });
    input.addEventListener('change', (event) => event.stopPropagation());
    slot.addEventListener('slotchange', () => this.update());
    this.updateAll();
  }

  connectedCallback(): void {
    this.#group = this.closest<HTMLElement>(KPZI_SEGMENTED_BUTTON_TAG) as
      (HTMLElement & SegmentGroupLink) | null;
    if (this.#group && segmentChanged in this.#group)
      this.#group[segmentChanged](this, 'connected');
  }

  disconnectedCallback(): void {
    const group = this.#group;
    this.#group = null;
    this.#state = STANDALONE;
    if (group && segmentChanged in group) group[segmentChanged](this, 'disconnected');
    this.update();
  }

  [applySegmentState](state: SegmentGroupState): void {
    this.#state = state;
    this.#applying = true;
    try {
      this.selected = state.selected;
    } finally {
      this.#applying = false;
    }
    this.update();
  }

  get [segmentControl](): HTMLInputElement {
    return this.#input;
  }

  protected override update(changed?: ReadonlySet<keyof typeof segmentProps>): void {
    const input = this.#input;
    const state = this.#state;
    input.type = state.mode === 'multiple' ? 'checkbox' : 'radio';
    input.checked = this.selected;
    input.disabled = this.disabled || state.groupDisabled;
    input.tabIndex = state.tabbable ? 0 : -1;
    const name = this.label || this.textContent.trim();
    if (name) input.setAttribute('aria-label', name);
    else input.removeAttribute('aria-label');
    if (state.size > 0) {
      input.setAttribute('aria-posinset', String(state.position));
      input.setAttribute('aria-setsize', String(state.size));
    } else {
      input.removeAttribute('aria-posinset');
      input.removeAttribute('aria-setsize');
    }
    this.#fallback.data = this.label;
    if (this.icon) {
      this.#icon.setAttribute('name', this.icon);
      if (!this.#icon.isConnected) this.#row.insertBefore(this.#icon, input.nextSibling);
    } else this.#icon.remove();

    const group = this.#group;
    if (!changed || this.#applying || !group || !(segmentChanged in group)) return;
    group[segmentChanged](this, changed.has('selected') ? 'selected' : 'other');
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-segment': KpziSegment;
  }
}
