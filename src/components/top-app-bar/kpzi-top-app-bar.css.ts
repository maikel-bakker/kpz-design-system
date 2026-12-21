/**
 * Shadow styles for <kpzi-top-app-bar>.
 *
 * The visual styles are the HTML/CSS layer in `top-app-bar.css`, shared unchanged with plain-HTML users.
 * This file adds only what needs shadow DOM or belongs to the component's behaviour (host display,
 * live regions). Write the reason next to each rule.
 */
import topAppBarLayerStyles from './top-app-bar.css?inline';

/** The variants. Each value is a `.kpzi-top-app-bar--<value>` modifier in top-app-bar.css. */
export const TOP_APP_BAR_VARIANTS = ['small', 'center-aligned', 'medium', 'large'] as const;

/** The HTML/CSS layer, adopted first. */
export const topAppBarStyles: string = topAppBarLayerStyles;

/** Component-only rules, adopted after the layer. */
export const topAppBarHostStyles = `
:host {
  display: block;
}

:host([hidden]) {
  display: none;
}
`;
