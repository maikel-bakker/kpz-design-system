/**
 * Private protocol between `<kpzi-segmented-button>` and its `<kpzi-segment>` children, after the
 * radio group's (`../radio/radio-internals.ts`).
 *
 * Native radios and checkboxes inside separate shadow roots do not group, so the group owns the
 * selection (its `value`), roving focus, the form value and validity, and pushes the resulting
 * state into each segment. A segment reports a user's input to its group through one method; there
 * are no document listeners or observers. Symbol keys keep this out of both public APIs. Not
 * exported from the package.
 */

export const KPZI_SEGMENTED_BUTTON_TAG = 'kpzi-segmented-button';
export const KPZI_SEGMENT_TAG = 'kpzi-segment';

export type SegmentMode = 'single' | 'multiple';

/** The state a group pushes into one of its segments. */
export interface SegmentGroupState {
  /** `single`: a radio; `multiple`: a checkbox. */
  mode: SegmentMode;
  /** This segment is part of the group's value. */
  selected: boolean;
  /** The whole group is disabled (its own attribute or a disabled ancestor fieldset). */
  groupDisabled: boolean;
  /** In the Tab order: the single-select group's one Tab stop, or every enabled checkbox. */
  tabbable: boolean;
  /** Single-select only: 1-based position and size among the shown segments; 0 otherwise. */
  position: number;
  size: number;
}

/** Segment method: apply the group's state. */
export const applySegmentState = Symbol('kpzi.segment.applyGroupState');
/** Segment getter: the inner native input (focus target and validation anchor). */
export const segmentControl = Symbol('kpzi.segment.control');
/** Group method: the user checked or unchecked this segment (click, Space). */
export const segmentInputByUser = Symbol('kpzi.segmentedButton.inputByUser');
/** Group method: a segment was connected, disconnected, or changed from code. */
export const segmentChanged = Symbol('kpzi.segmentedButton.segmentChanged');

export interface SegmentGroupLink {
  [segmentInputByUser](segment: HTMLElement, checked: boolean): void;
  [segmentChanged](
    segment: HTMLElement,
    change: 'connected' | 'disconnected' | 'selected' | 'other',
  ): void;
}

export interface SegmentLink {
  [applySegmentState](state: SegmentGroupState): void;
  readonly [segmentControl]: HTMLInputElement;
}

/** Submitted when a segment has no `value`, as for a native radio or checkbox. */
export const KPZI_SEGMENT_DEFAULT_VALUE = 'on';

/** A segment's value from its attribute, so it works before the element is upgraded. */
export const segmentValueOf = (segment: Element): string =>
  segment.getAttribute('value') || KPZI_SEGMENT_DEFAULT_VALUE;
