import { anchorPositioningStyles } from '../../core/anchor';
import searchLayerStyles from './search.css?inline';
export const SEARCH_VARIANTS = ['default'] as const;
export const searchStyles: string = searchLayerStyles;
export const searchHostStyles = `
:host { display: block; max-inline-size: 100%; }
:host([hidden]) { display: none; }
.kpzi-search__suggestions[hidden] { display: none; }
.kpzi-search__live { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
${anchorPositioningStyles}
`;
