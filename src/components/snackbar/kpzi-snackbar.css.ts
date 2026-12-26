/**
 * Shadow styles for <kpzi-snackbar>.
 *
 * The visual styles are the HTML/CSS layer in `snackbar.css`, shared unchanged with plain-HTML users.
 * This file adds only what needs shadow DOM or belongs to the component's behaviour (host display,
 * live regions). Write the reason next to each rule.
 */
import snackbarLayerStyles from './snackbar.css?inline';

export const SNACKBAR_VARIANTS = ['default'] as const;

/** The HTML/CSS layer, adopted first. */
export const snackbarStyles: string = snackbarLayerStyles;

/** Component-only rules, adopted after the layer. */
export const snackbarHostStyles = `
:host {
  display: block;
}

:host([hidden]) {
  display: none;
}

/* The layer gives the bar and its buttons their own display, which beats the UA [hidden] rule; the
   component hides them (a closed bar, no action, not closable) with the hidden attribute. */
[hidden] {
  display: none;
}

:host([open]) {
  position: fixed;
  inset-block-end: var(--kpzi-space-4);
  inset-inline: var(--kpzi-space-4);
  display: flex;
  justify-content: center;
  pointer-events: none;
}

:host([open]) .kpzi-snackbar {
  pointer-events: auto;
}

/* The live region is behaviour-only and stays mounted outside the hidden visual surface. */
.kpzi-snackbar__live {
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
`;
