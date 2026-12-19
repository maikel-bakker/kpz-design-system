/**
 * Shadow styles for <kpzi-icon-button>.
 *
 * The visual styles are the HTML/CSS layer in `icon-button.css`, shared unchanged with plain-HTML
 * users. This file adds only host display rules: the host is `inline-flex`, so it is exactly as
 * big as the inner 44px button and adds no line-box strut around it.
 */
import iconButtonLayerStyles from './icon-button.css?inline';

/**
 * Emphasis, lowest first. Each value is a `.kpzi-icon-button--<value>` modifier in icon-button.css.
 * tertiary = M3 standard, secondary = M3 outlined, tonal = M3 filled tonal, primary = M3 filled.
 */
export const ICON_BUTTON_VARIANTS = ['tertiary', 'secondary', 'tonal', 'primary'] as const;

/** The HTML/CSS layer, adopted first. */
export const iconButtonStyles: string = iconButtonLayerStyles;

/** Component-only rules, adopted after the layer. */
export const iconButtonHostStyles = `
:host {
  display: inline-flex;
  vertical-align: middle;
}

:host([hidden]) {
  display: none;
}
`;
