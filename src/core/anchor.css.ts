/**
 * Shared CSS for overlays positioned by `positionAnchor`.
 *
 * The placement rules are the plain CSS file `anchored.css`, also shipped in
 * `src/styles/components.css` for plain-HTML users. A Web Component whose overlay lives in its
 * shadow root adopts this string in that root.
 */
import anchoredStyles from './anchored.css?inline';

export const anchorPositioningStyles: string = anchoredStyles;
