/**
 * Shadow styles for <kpzi-list-item>.
 *
 * The visual styles are the HTML/CSS layer in `list-item.css`, shared unchanged with plain-HTML
 * users. This file adds only what needs shadow DOM.
 */
import listItemLayerStyles from './list-item.css?inline';

/** The kinds of primary target a row has. */
export const LIST_ITEM_TYPES = ['static', 'link', 'button'] as const;

/** The HTML/CSS layer, adopted first. */
export const listItemStyles: string = listItemLayerStyles;

/** Component-only rules, adopted after the layer. */
export const listItemHostStyles = `
:host {
  display: block;
}

:host([hidden]) {
  display: none;
}

/* The layer hides an empty leading or trailing part with :empty, but a part holding a <slot> is
   never empty, so the element hides it when nothing is slotted (the hidden attribute). */
[hidden] {
  display: none;
}
`;
