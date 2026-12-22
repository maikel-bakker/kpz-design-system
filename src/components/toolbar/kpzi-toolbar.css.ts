/**
 * Shadow styles for <kpzi-toolbar>.
 *
 * Visuals are shared unchanged from `toolbar.css`. The slot rule is shadow-only: `display: contents`
 * lets assigned controls participate in the inner flex layout without adding wrapper boxes.
 */
import toolbarLayerStyles from './toolbar.css?inline';

export const TOOLBAR_VARIANTS = ['docked', 'floating'] as const;
export const TOOLBAR_ORIENTATIONS = ['horizontal', 'vertical'] as const;

/** The HTML/CSS layer, adopted first. */
export const toolbarStyles: string = toolbarLayerStyles;

/** Host and slot rules needed to expose the shared layer through the component's shadow tree. */
export const toolbarHostStyles = `
:host {
  display: block;
}

:host([hidden]) {
  display: none;
}

slot {
  display: contents;
}
`;
