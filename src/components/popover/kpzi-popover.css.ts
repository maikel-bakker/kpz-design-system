/**
 * Shadow styles for <kpzi-popover>.
 *
 * The visual styles are the HTML/CSS layer in `popover.css`, shared unchanged with plain-HTML users.
 * This file adds only what needs shadow DOM or belongs to the component's behaviour:
 * - wrap mode: the host takes no box (`display: contents`), so the trigger lays out as if it were
 *   not wrapped; the trigger wrapper is `inline-flex`, the box the popover is anchored to
 *   (`OverlayTriggerController`: it must hug the trigger, so not `inline-block` or `contents`);
 * - `for` mode: the host itself is the popover (`[popover]` on the host), so the UA popover box
 *   (border, padding, Canvas background) is removed from it, the inner `.kpzi-popover` draws the
 *   surface, and the host fades as the inner element does when it is the popover. Only `:host()`
 *   can select the host from its own shadow styles;
 * - the first and last slotted body elements lose their outer margins, as
 *   `.kpzi-popover__body > :first-child` does in the HTML/CSS layer. Slotted elements are not
 *   children of the body wrapper in the shadow tree, so only `::slotted()` can reach them.
 */
import type { KpziAnchorPlacement } from '../../core';
import popoverLayerStyles from './popover.css?inline';

/** Every placement the anchor helper supports, side then alignment. */
export const POPOVER_PLACEMENTS = [
  'block-end-start',
  'block-end-center',
  'block-end-end',
  'block-start-start',
  'block-start-center',
  'block-start-end',
  'inline-end-start',
  'inline-end-center',
  'inline-end-end',
  'inline-start-start',
  'inline-start-center',
  'inline-start-end',
] as const satisfies readonly KpziAnchorPlacement[];

export type KpziPopoverPlacement = (typeof POPOVER_PLACEMENTS)[number];

/** The HTML/CSS layer, adopted first. */
export const popoverStyles: string = popoverLayerStyles;

/** Component-only rules, adopted after the layer. */
export const popoverHostStyles = `
:host(:not([popover])) {
  display: contents;
}

:host([hidden]) {
  display: none;
}

.trigger {
  display: inline-flex;
}

.trigger[hidden] {
  display: none;
}

:host([popover]) {
  box-sizing: border-box;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  overflow: visible;
  transition-property: opacity, display, overlay;
  transition-duration: var(--kpzi-popover-enter-duration);
  transition-timing-function: var(--kpzi-popover-enter-easing);
  transition-behavior: allow-discrete;
}

:host([popover]:not(:popover-open)) {
  opacity: 0;
  transition-duration: var(--kpzi-popover-exit-duration);
  transition-timing-function: var(--kpzi-popover-exit-easing);
}

@starting-style {
  :host(:popover-open) {
    opacity: 0;
  }
}

.kpzi-popover__body ::slotted(:first-child) {
  margin-block-start: 0;
}

.kpzi-popover__body ::slotted(:last-child) {
  margin-block-end: 0;
}
`;
