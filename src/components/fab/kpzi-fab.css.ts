/**
 * Shadow styles for <kpzi-fab>.
 *
 * The visual styles are the HTML/CSS layer in `fab.css`, shared unchanged with plain-HTML users.
 * This file adds only what needs shadow DOM or belongs to the component's behaviour (host display,
 * live regions). Write the reason next to each rule.
 */
import fabLayerStyles from './fab.css?inline';

// TODO: the real variants. Each value is a `.kpzi-fab--<value>` modifier in fab.css.
export const FAB_VARIANTS = ['subtle', 'strong'] as const;
export const FAB_SIZES = ['default', 'medium', 'large'] as const;

/** The HTML/CSS layer, adopted first. */
export const fabStyles: string = fabLayerStyles;

/** Component-only rules, adopted after the layer. */
export const fabHostStyles = `
:host {
  display: inline-block;
  max-width: 100%;
  vertical-align: middle;
}

:host([hidden]) {
  display: none;
}

.kpzi-fab {
  width: 100%;
}
`;
