/**
 * Shadow styles for <kpzi-navigation-drawer>.
 *
 * The visual styles are the HTML/CSS layer in `navigation-drawer.css`, shared unchanged with plain-HTML users.
 * This file adds only what needs shadow DOM or belongs to the component's behaviour (host display,
 * live regions). Write the reason next to each rule.
 */
import navigationDrawerLayerStyles from './navigation-drawer.css?inline';

/** Display modes. `modal` awaits the shared modal surface decision in #189. */
export const NAVIGATION_DRAWER_MODES = ['standard', 'modal', 'auto'] as const;

/** The HTML/CSS layer, adopted first. */
export const navigationDrawerStyles: string = navigationDrawerLayerStyles;

/** Component-only rules, adopted after the layer. */
export const navigationDrawerHostStyles = `
:host {
  display: block;
  block-size: 100%;
}

:host([hidden]) {
  display: none;
}

/* Destinations remain light-DOM children so navigation-item can reuse its public behaviour. */
::slotted(kpzi-navigation-item) {
  display: block;
}
`;
