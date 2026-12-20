/**
 * Shadow styles for <kpzi-menu> and <kpzi-menu-item>.
 *
 * The visual styles are the HTML/CSS layer in `menu.css`, shared unchanged with plain-HTML users.
 * These sheets add only what needs shadow DOM or belongs to the components' behaviour. The reason
 * is next to each rule.
 */
import type { KpziAnchorPlacement } from '../../core';
import menuLayerStyles from './menu.css?inline';

/** The kinds of `<kpzi-menu-item>`: an action, or a checkbox or radio choice. */
export const MENU_ITEM_TYPES = ['action', 'checkbox', 'radio'] as const;

/** Every placement the anchor helper supports, in the `<side>-<alignment>` form. */
export const MENU_PLACEMENTS = [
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

/** The HTML/CSS layer, adopted after the anchor rules so its size limits win. */
export const menuStyles: string = menuLayerStyles;

/**
 * `<kpzi-menu>` rules, adopted after the layer. The reasons, rule by rule (kept out of the string,
 * which ships unminified):
 * - `:host` takes no box when wrapping the trigger: the trigger wrapper is the box (and the
 *   anchor), and the menu renders in the top layer.
 * - `.trigger` is the anchor in wrap mode: a box that hugs the slotted trigger
 *   (OverlayTriggerController). Not inline-block, which adds room for descenders below it.
 * - `:host([popover])`: with `for`, the host itself is the popover, anchored to a trigger outside
 *   it (an anchor name does not resolve from a shadow tree to an outer one). The host's display
 *   must not undo the UA rule that hides a closed popover, and its UA popover box (border,
 *   padding, Canvas colours, scrolling) is reset so the inner .kpzi-menu draws the container. Its
 *   overflow stays visible so the container's shadow is not clipped; the container scrolls itself
 *   within the viewport, and the empty trigger wrapper takes no line.
 */
export const menuHostStyles = `
:host { display: contents; }
:host([hidden]) { display: none; }
.trigger { display: inline-flex; vertical-align: middle; }
:host([popover]:not(:popover-open)) { display: none; }
:host([popover]:popover-open) {
  display: block;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  overflow: visible;
}
:host([popover]) .trigger { display: none; }
:host([popover]) .kpzi-menu {
  max-inline-size: min(calc(var(--kpzi-space-10) * 7), 100vw - var(--kpzi-menu-viewport-margin) * 2);
  max-block-size: calc(100vh - var(--kpzi-menu-viewport-margin) * 2);
}
`;

/**
 * `<kpzi-menu-item>` rules, adopted after the layer:
 * - The icon and supporting-text wrappers hold slots, so they are never :empty. The element hides
 *   them with [hidden] while nothing is slotted; the layer's display would otherwise override it.
 * - A slotted `<kpzi-icon>` fills the 24px icon box. Slotted content is only reachable with
 *   ::slotted().
 */
export const menuItemHostStyles = `
:host { display: block; }
:host([hidden]) { display: none; }
.kpzi-menu__icon[hidden], .kpzi-menu__supporting[hidden] { display: none; }
.kpzi-menu__icon ::slotted(*) { inline-size: 100%; block-size: 100%; }
`;

/**
 * A plain <hr> between items is light DOM: the divider styles can only reach it through
 * ::slotted(). These are the same tokens as .kpzi-menu__divider in the layer.
 */
export const menuDividerStyles = `
::slotted(hr) {
  box-sizing: content-box;
  block-size: 0;
  margin-block: var(--kpzi-menu-divider-margin-block);
  margin-inline: 0;
  border: 0;
  border-block-start: var(--kpzi-menu-divider-width) solid var(--kpzi-menu-divider);
}
`;
