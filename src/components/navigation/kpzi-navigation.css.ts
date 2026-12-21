/**
 * Shadow styles for <kpzi-navigation>.
 *
 * The visual styles are the HTML/CSS layer in `navigation.css`, shared unchanged with plain-HTML users.
 * This file adds only what needs shadow DOM or belongs to the component's behaviour (host display,
 * live regions). Write the reason next to each rule.
 */
import navigationLayerStyles from './navigation.css?inline';

/** Layouts: each is a `.kpzi-navigation--<value>` modifier in navigation.css. */
export const NAVIGATION_LAYOUTS = ['bar', 'rail', 'auto'] as const;

/** The HTML/CSS layer, adopted first. */
export const navigationStyles: string = navigationLayerStyles;

/** Component-only rules, adopted after the layer. */
export const navigationHostStyles = `
:host {
  display: block;
}

:host([hidden]) {
  display: none;
}

/* The layer's elements set their own display, which beats the UA [hidden] rule; the components
   hide parts (an absent icon, an empty badge) with the hidden attribute. */
[hidden] {
  display: none;
}
`;
