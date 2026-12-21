/**
 * Shadow styles for <kpzi-card>.
 *
 * The visual styles are the HTML/CSS layer in `card.css`, shared unchanged with plain-HTML users.
 * This file adds only what needs shadow DOM or belongs to the component's behaviour (host display,
 * live regions). Write the reason next to each rule.
 */
import cardLayerStyles from './card.css?inline';

export const CARD_VARIANTS = ['outlined', 'elevated', 'filled'] as const;

/** The HTML/CSS layer, adopted first. */
export const cardStyles: string = cardLayerStyles;

/** Component-only rules, adopted after the layer. */
export const cardHostStyles = `
:host {
  display: block;
}

:host([hidden]) {
  display: none;
}
`;
