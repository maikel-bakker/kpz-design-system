/**
 * Shadow styles for <kpzi-list>.
 *
 * The visual styles are the HTML/CSS layer in `list.css`, shared unchanged with plain-HTML users.
 * This file adds only what needs shadow DOM.
 */
import listLayerStyles from './list.css?inline';

/** `default` (no dividers) and `divided`. Each non-default value is a `.kpzi-list--<value>` modifier. */
export const LIST_VARIANTS = ['default', 'divided'] as const;

/** Line counts: each is a `.kpzi-list--<n>-line` modifier, except the default one-line. */
export const LIST_LINES = ['1', '2', '3'] as const;

/** The HTML/CSS layer, adopted first. */
export const listStyles: string = listLayerStyles;

/** Component-only rules, adopted after the layer. */
export const listHostStyles = `
:host {
  display: block;
}

:host([hidden]) {
  display: none;
}

/* The layer's divider rule selects .kpzi-list-item siblings, which a shadow stylesheet can't reach
   once they are slotted. ::slotted() is the only way to draw the same divider between slotted rows. */
.kpzi-list--divided ::slotted(kpzi-list-item:not(:first-child)) {
  border-block-start: var(--kpzi-list-divider-width) solid var(--kpzi-list-divider);
}
`;
