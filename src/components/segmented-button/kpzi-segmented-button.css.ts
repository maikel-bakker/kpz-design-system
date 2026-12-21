/**
 * Shadow styles for <kpzi-segmented-button> and <kpzi-segment>.
 *
 * The visual styles are the HTML/CSS layer in `segmented-button.css`, shared unchanged with
 * plain-HTML users. These sheets add only what needs shadow DOM.
 */
import segmentedButtonLayerStyles from './segmented-button.css?inline';

/** The HTML/CSS layer, adopted first by both elements. */
export const segmentedButtonStyles: string = segmentedButtonLayerStyles;

/** The group's host box. */
export const segmentedButtonHostStyles = `
:host { display: block; max-inline-size: 100%; }
:host([hidden]) { display: none; }
`;

/**
 * Each segment's host is a grid item of the group's __segments (the slot is display: contents).
 * Each segment's label sits alone in its own shadow root, so the layer's
 * `__segment + __segment` divider can't match: the host's position among its siblings draws it.
 */
export const segmentHostStyles = `
:host { display: flex; min-inline-size: 0; }
:host([hidden]) { display: none; }
.kpzi-segmented-button__segment { flex: 1 1 auto; }
:host(:not(:first-of-type)) .kpzi-segmented-button__segment {
  border-inline-start: var(--kpzi-segmented-button-border-width) solid var(--kpzi-segmented-button-border);
}
@media (forced-colors: active) {
  :host(:not(:first-of-type)) .kpzi-segmented-button__segment { border-inline-start-color: ButtonText; }
}
`;
