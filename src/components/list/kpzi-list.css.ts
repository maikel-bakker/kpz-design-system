/**
 * Shadow styles for <kpzi-list>.
 *
 * The visual styles are the HTML/CSS layer in `list.css`, shared unchanged with plain-HTML users.
 * This file adds only what needs shadow DOM or belongs to the component's behaviour (host display,
 * live regions). Write the reason next to each rule.
 */
import listLayerStyles from './list.css?inline';

// TODO: the real variants. Each value is a `.kpzi-list--<value>` modifier in list.css.
export const LIST_VARIANTS = ['default', 'divided'] as const;

/** The HTML/CSS layer, adopted first. */
export const listStyles: string = listLayerStyles;

/** Component-only rules, adopted after the layer. */
export const listHostStyles = `
:host {
  display: block;
}

:host([hidden]) {
  display: none;
}
`;
