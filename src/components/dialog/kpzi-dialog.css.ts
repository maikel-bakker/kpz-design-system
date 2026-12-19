/**
 * Shadow styles for <kpzi-dialog>.
 *
 * The visual styles are the HTML/CSS layer in `dialog.css`, shared unchanged with plain-HTML users.
 * This file adds only what needs shadow DOM or belongs to the component's behaviour:
 * - the host takes no space (`display: contents`): the dialog renders in the top layer;
 * - the first and last slotted content elements lose their outer margins, as
 *   `.kpzi-dialog__content > :first-child` does in the HTML/CSS layer. Slotted elements are not
 *   children of the content wrapper in the shadow tree, so only `::slotted()` can reach them.
 */
import dialogLayerStyles from './dialog.css?inline';

/** The HTML/CSS layer, adopted first. */
export const dialogStyles: string = dialogLayerStyles;

/** Component-only rules, adopted after the layer. */
export const dialogHostStyles = `
:host {
  display: contents;
}

:host([hidden]) {
  display: none;
}

.kpzi-dialog__content ::slotted(:first-child) {
  margin-block-start: 0;
}

.kpzi-dialog__content ::slotted(:last-child) {
  margin-block-end: 0;
}
`;
