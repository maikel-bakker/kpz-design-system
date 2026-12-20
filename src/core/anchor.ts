import { anchorPositioningStyles } from './anchor.css';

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

/** The block class the helper adds; placements are its `--<placement>` modifiers. */
export const ANCHORED_CLASS = 'kpzi-anchored';

const isAnchoredClass = (className: string): boolean =>
  className === ANCHORED_CLASS || className.startsWith(`${ANCHORED_CLASS}--`);

const supportsAnchorPositioning = (): boolean =>
  typeof CSS !== 'undefined' &&
  typeof CSS.supports === 'function' &&
  CSS.supports('anchor-name: --kpzi-anchor-test');

const treeScope = (element: Element): Node => element.getRootNode();

/**
 * Binds an anchor element to an overlay in the same tree scope.
 *
 * The returned disposer restores the inline properties and classes changed by this helper. When CSS anchor positioning is unavailable this is a no-op, leaving the overlay to the
 * Popover API or the caller's own positioning rules. Cross-shadow-tree pairs warn and
 * are not mutated because browsers disagree on whether such anchors can resolve.
 *
 * The overlay gets `.kpzi-anchored` and a `.kpzi-anchored--<placement>` modifier. Their rules are
 * in `anchored.css`: a shadow root holding the overlay adopts `anchorPositioningStyles`, and a
 * light-DOM overlay gets them from `src/styles/components.css`.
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
  const previousClasses = [...overlay.classList].filter(isAnchoredClass);

  anchor.style.setProperty('anchor-name', name);
  overlay.style.setProperty('position-anchor', name);
  if (options.offset === undefined) overlay.style.removeProperty('--kpzi-anchor-offset');
  else overlay.style.setProperty('--kpzi-anchor-offset', options.offset);
  overlay.classList.remove(...previousClasses);
  overlay.classList.add(ANCHORED_CLASS, `${ANCHORED_CLASS}--${placement}`);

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
    overlay.classList.remove(...[...overlay.classList].filter(isAnchoredClass));
    overlay.classList.add(...previousClasses);
  };
};

export { anchorPositioningStyles };
