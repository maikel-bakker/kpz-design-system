/**
 * Shadow styles for `<kpzi-fab-menu>` and `<kpzi-fab-menu-item>`.
 *
 * Visuals live in `fab-menu.css`, shared unchanged with plain HTML. These rules only support the
 * slotted trigger/host and hide the icon wrapper when its icon is missing.
 */
import fabMenuLayerStyles from './fab-menu.css?inline';

/** The HTML/CSS layer, adopted after the shared anchor positioning rules. */
export const fabMenuStyles: string = fabMenuLayerStyles;

/** Host-only layout: the wrapper hugs the assigned FAB without owning its placement. */
export const fabMenuHostStyles = `
:host { display: contents; }
:host([hidden]) { display: none; }
.trigger { display: inline-flex; vertical-align: middle; }
`;

/** The item host participates in the menu's flat tree; its native button is in the shadow root. */
export const fabMenuItemHostStyles = `
:host { display: block; }
:host([hidden]) { display: none; }
.kpzi-fab-menu__icon[hidden] { display: none; }
`;
