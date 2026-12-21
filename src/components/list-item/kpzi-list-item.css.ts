/**
 * Shadow styles for <kpzi-list-item>.
 *
 * The visual styles are the HTML/CSS layer in `list-item.css`, shared unchanged with plain-HTML users.
 * This file adds only what needs shadow DOM or belongs to the component's behaviour (host display,
 * live regions). Write the reason next to each rule.
 */
import listItemLayerStyles from './list-item.css?inline';

// TODO: the real variants. Each value is a `.kpzi-list-item--<value>` modifier in list-item.css.
export const LIST_ITEM_VARIANTS = ['default'] as const;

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
`;
