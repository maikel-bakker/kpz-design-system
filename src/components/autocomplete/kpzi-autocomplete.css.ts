/**
 * Shadow styles for `<kpzi-autocomplete>`.
 *
 * The visual field and listbox are the standalone HTML/CSS layer in `autocomplete.css`; these
 * rules only supply host display, the live-region hiding, hidden-state protection and the shared
 * anchor positioning needed by the shadow-root popup.
 */
import { anchorPositioningStyles } from '../../core/anchor';
import autocompleteLayerStyles from './autocomplete.css?inline';

/** The HTML/CSS layer, adopted first. */
export const autocompleteStyles: string = autocompleteLayerStyles;

/** Component-only rules, adopted after the layer. */
export const autocompleteHostStyles = `
:host {
  display: block;
  max-inline-size: 100%;
}

:host([hidden]) {
  display: none;
}

/* Preserve the controller's hidden state against the component's listbox display rules. */
.kpzi-autocomplete__listbox[hidden] {
  display: none;
}

/* The single result-count region is announced but not visually rendered. */
.kpzi-autocomplete__live {
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

${anchorPositioningStyles}
`;
