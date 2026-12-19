/**
 * Private protocol between `<kpzi-radio-group>` and its `<kpzi-radio>` children.
 *
 * Native radios inside separate shadow roots do not form a group, so the group element owns the
 * selection, roving focus and form value, and pushes the resulting state into each radio. The
 * methods are keyed by symbols so they are not part of either element's public API. Not exported
 * from the package.
 */

export const KPZI_RADIO_GROUP_TAG = 'kpzi-radio-group';
export const KPZI_RADIO_TAG = 'kpzi-radio';

/** The state a group pushes into one of its radios. */
export interface RadioGroupState {
  /** This radio is the group's selection. */
  checked: boolean;
  /** The whole group is disabled (its own attribute or a disabled ancestor fieldset). */
  groupDisabled: boolean;
  /** This radio is the group's one Tab stop (roving tabindex). */
  tabbable: boolean;
  /** The group has an error: the radio is marked `aria-invalid` and shows the error style. */
  invalid: boolean;
  /**
   * 1-based position and group size among the shown radios, for `aria-posinset` /
   * `aria-setsize`. Both 0 for a hidden radio, which then carries neither attribute.
   */
  position: number;
  size: number;
}

/** Radio method: apply the group's state. */
export const applyGroupState = Symbol('kpzi.radio.applyGroupState');
/** Radio getter: the inner native input (focus target and validation anchor). */
export const radioControl = Symbol('kpzi.radio.control');
/** Group method: the user selected this radio (click, Space). */
export const selectByUser = Symbol('kpzi.radioGroup.selectByUser');
/** Group method: a radio was connected, disconnected, or changed from code. */
export const radioChanged = Symbol('kpzi.radioGroup.radioChanged');

/** What a radio needs from its group. */
export interface RadioGroupLink {
  [selectByUser](radio: HTMLElement): void;
  [radioChanged](
    radio: HTMLElement,
    change: 'connected' | 'disconnected' | 'checked' | 'other',
  ): void;
}

/** What a group needs from a radio. Absent until the radio element is upgraded. */
export interface RadioLink {
  [applyGroupState](state: RadioGroupState): void;
  readonly [radioControl]: HTMLInputElement;
}

/** Submitted when a radio has no `value`, as for a native radio. */
export const KPZI_RADIO_DEFAULT_VALUE = 'on';

/** A radio's value from its attribute, so it works before the element is upgraded. */
export const radioValueOf = (radio: Element): string =>
  radio.getAttribute('value') || KPZI_RADIO_DEFAULT_VALUE;
