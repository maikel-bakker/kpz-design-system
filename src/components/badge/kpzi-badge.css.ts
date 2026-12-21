/**
 * Shadow styles for <kpzi-badge>.
 *
 * The visual styles are the HTML/CSS layer in `badge.css`, shared unchanged with plain-HTML users.
 * This file adds only what needs shadow DOM or belongs to the component's behaviour (host display,
 * live regions). Write the reason next to each rule.
 */
import badgeLayerStyles from './badge.css?inline';

export const BADGE_VARIANTS = ['dot', 'count'] as const;

/** The HTML/CSS layer, adopted first. */
export const badgeStyles: string = badgeLayerStyles;

/** Component-only rules, adopted after the layer. */
export const badgeHostStyles = `
:host {
  display: inline-block;
  vertical-align: middle;
}

:host([hidden]) {
  display: none;
}
`;
