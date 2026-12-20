import { anchorPositioningHostStyles, anchorPositioningStyles } from './anchor.css';

/** The four logical sides on which an anchored overlay can be placed. */
export type KpziAnchorSide = 'block-end' | 'block-start' | 'inline-end' | 'inline-start';

/** Alignment of the overlay along the side of its anchor. */
export type KpziAnchorAlignment = 'start' | 'center' | 'end';

/** A logical side and alignment, for example `block-end-start`. */
export type KpziAnchorPlacement = `${KpziAnchorSide}-${KpziAnchorAlignment}`;

export interface KpziAnchorOptions {
  /** Placement relative to the anchor. Defaults to `block-end-start`. */
  readonly placement?: KpziAnchorPlacement;
  /** CSS length used between the anchor and overlay. Defaults to `var(--kpzi-space-1)`. */
  readonly offset?: string;
}

/** The result of binding one trigger to one positioned overlay. */
export type KpziAnchorDisposer = () => void;

let anchorId = 0;

const supportsAnchorPositioning = (): boolean =>
  typeof CSS !== 'undefined' &&
  typeof CSS.supports === 'function' &&
  CSS.supports('anchor-name: --kpzi-anchor-test');

const treeScope = (element: Element): Node => element.getRootNode();

/**
 * Binds an anchor element to an overlay in the same tree scope.
 *
 * The returned disposer restores all inline properties and the data attributes changed by this
 * helper. When CSS anchor positioning is unavailable this is a no-op, leaving the overlay to the
 * Popover API or the caller's own positioning rules. Cross-shadow-tree pairs warn in development;
 * they are not mutated because browsers disagree on whether such anchors can resolve.
 *
 * The overlay must adopt `anchorPositioningStyles` (or an equivalent copy) for the placement
 * class to have an effect.
 */
export const positionAnchor = (
  anchor: HTMLElement,
  overlay: HTMLElement,
  options: KpziAnchorOptions = {},
): KpziAnchorDisposer => {
  if (!supportsAnchorPositioning()) return () => {};

  if (treeScope(anchor) !== treeScope(overlay)) {
    console.warn(
      '[KPZI] Anchor and overlay must be in the same tree scope; cross-shadow-tree anchoring is not supported.',
    );
    return () => {};
  }

  const name = `--kpzi-anchor-${++anchorId}`;
  const placement = options.placement ?? 'block-end-start';
  const previousAnchorName = anchor.style.getPropertyValue('anchor-name');
  const previousPositionAnchor = overlay.style.getPropertyValue('position-anchor');
  const previousOffset = overlay.style.getPropertyValue('--kpzi-anchor-offset');
  const previousPositioned = overlay.classList.contains('kpzi-anchor-positioned');
  const previousPlacement = overlay.className.match(/(?:^|\s)kpzi-anchor-placement-([^\s]+)/)?.[1];

  anchor.style.setProperty('anchor-name', name);
  overlay.style.setProperty('position-anchor', name);
  if (options.offset === undefined) overlay.style.removeProperty('--kpzi-anchor-offset');
  else overlay.style.setProperty('--kpzi-anchor-offset', options.offset);
  overlay.classList.add('kpzi-anchor-positioned', `kpzi-anchor-placement-${placement}`);

  let disposed = false;
  return () => {
    if (disposed) return;
    disposed = true;

    if (previousAnchorName) anchor.style.setProperty('anchor-name', previousAnchorName);
    else anchor.style.removeProperty('anchor-name');
    if (previousPositionAnchor)
      overlay.style.setProperty('position-anchor', previousPositionAnchor);
    else overlay.style.removeProperty('position-anchor');
    if (previousOffset) overlay.style.setProperty('--kpzi-anchor-offset', previousOffset);
    else overlay.style.removeProperty('--kpzi-anchor-offset');
    overlay.classList.remove('kpzi-anchor-positioned');
    for (const className of [...overlay.classList]) {
      if (className.startsWith('kpzi-anchor-placement-')) overlay.classList.remove(className);
    }
    if (previousPositioned) overlay.classList.add('kpzi-anchor-positioned');
    if (previousPlacement) overlay.classList.add(`kpzi-anchor-placement-${previousPlacement}`);
  };
};

export { anchorPositioningHostStyles, anchorPositioningStyles };
