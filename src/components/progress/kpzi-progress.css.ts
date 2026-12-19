/**
 * Shadow styles for <kpzi-progress>.
 *
 * The visual styles are the HTML/CSS layer in `progress.css`, shared unchanged with plain-HTML users.
 * This file adds only what needs shadow DOM or belongs to the component's behaviour (host display,
 * live regions). Write the reason next to each rule.
 */
import progressLayerStyles from './progress.css?inline';

export const PROGRESS_SHAPES = ['linear', 'circular'] as const;
export const PROGRESS_SIZES = ['md', 'sm'] as const;

/** The HTML/CSS layer, adopted first. */
export const progressStyles: string = progressLayerStyles;

/** Component-only rules, adopted after the layer. */
export const progressHostStyles = `
:host {
  display: block;
}

:host([shape='circular']) {
  display: inline-block;
}

:host([hidden]) {
  display: none;
}
`;
