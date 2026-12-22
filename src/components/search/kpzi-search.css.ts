import { anchorPositioningStyles } from '../../core/anchor';
import searchLayerStyles from './search.css?inline';
export const searchStyles: string = searchLayerStyles;
/**
 * Component-only rules: the host's own box, the hidden listbox (the controller toggles \`hidden\`,
 * which the layer's display would otherwise override), the visually hidden live region, and the
 * anchor-positioning helper's rules for the popup.
 */
export const searchHostStyles = `
:host { display: block; max-inline-size: 100%; }
:host([hidden]) { display: none; }
.kpzi-search__suggestions[hidden] { display: none; }
.kpzi-search__view:not([open]) { display: none; }
.kpzi-search__live { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
${anchorPositioningStyles}
`;
