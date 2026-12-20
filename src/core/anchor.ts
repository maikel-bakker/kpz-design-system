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

const supportsAnchorPositioning = (): boolean =>
  typeof CSS !== 'undefined' &&
  typeof CSS.supports === 'function' &&
  CSS.supports('anchor-name: --kpzi-anchor-test');

const treeScope = (element: Element): Node => element.getRootNode();

const px = (value: string, fallback: number): number => {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const offsetPixels = (overlay: HTMLElement): number =>
  px(
    getComputedStyle(overlay).getPropertyValue('--kpzi-anchor-offset') ||
      getComputedStyle(document.documentElement).getPropertyValue('--kpzi-space-1'),
    4,
  );

const fallbackPosition = (
  anchor: HTMLElement,
  overlay: HTMLElement,
  placement: KpziAnchorPlacement,
): void => {
  const anchorRect = anchor.getBoundingClientRect();
  const overlayRect = overlay.getBoundingClientRect();
  const gap = offsetPixels(overlay);
  const direction = getComputedStyle(anchor).direction;
  const rtl = direction === 'rtl';
  const logicalStart = rtl ? anchorRect.right - overlayRect.width : anchorRect.left;
  const logicalEnd = rtl
    ? anchorRect.left - overlayRect.width
    : anchorRect.right - overlayRect.width;
  const alignBlock = (alignment: KpziAnchorAlignment): number =>
    alignment === 'start'
      ? anchorRect.left
      : alignment === 'end'
        ? anchorRect.right - overlayRect.width
        : anchorRect.left + (anchorRect.width - overlayRect.width) / 2;
  const alignInline = (alignment: KpziAnchorAlignment): number =>
    alignment === 'start'
      ? anchorRect.top
      : alignment === 'end'
        ? anchorRect.bottom - overlayRect.height
        : anchorRect.top + (anchorRect.height - overlayRect.height) / 2;

  const [side, alignment] = placement.split('-') as [KpziAnchorSide, KpziAnchorAlignment];
  let left = side.startsWith('block')
    ? alignBlock(alignment)
    : side === 'inline-end'
      ? logicalEnd
      : logicalStart;
  let top =
    side === 'block-end'
      ? anchorRect.bottom + gap
      : side === 'block-start'
        ? anchorRect.top - overlayRect.height - gap
        : alignInline(alignment);
  if (side === 'inline-end')
    left = rtl ? anchorRect.left - overlayRect.width - gap : anchorRect.right + gap;
  if (side === 'inline-start')
    left = rtl ? anchorRect.right + gap : anchorRect.left - overlayRect.width - gap;

  const margin = gap;
  left = Math.min(
    Math.max(left, margin),
    Math.max(margin, window.innerWidth - overlayRect.width - margin),
  );
  top = Math.min(
    Math.max(top, margin),
    Math.max(margin, window.innerHeight - overlayRect.height - margin),
  );
  overlay.style.left = `${left}px`;
  overlay.style.top = `${top}px`;
  overlay.style.right = 'auto';
  overlay.style.bottom = 'auto';
  overlay.style.maxInlineSize = `${Math.max(0, window.innerWidth - margin * 2)}px`;
  overlay.style.maxBlockSize = `${Math.max(0, window.innerHeight - margin * 2)}px`;
};

/**
 * Binds an anchor element to an overlay in the same tree scope.
 *
 * The returned disposer restores all inline properties and the data attributes changed by this
 * helper. When CSS anchor positioning is unavailable this helper measures and positions the overlay
 * with a fixed-position fallback that flips and clamps to the viewport. Cross-shadow-tree pairs warn;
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
  const previousLeft = overlay.style.left;
  const previousTop = overlay.style.top;
  const previousRight = overlay.style.right;
  const previousBottom = overlay.style.bottom;
  const previousMaxInlineSize = overlay.style.maxInlineSize;
  const previousMaxBlockSize = overlay.style.maxBlockSize;
  const previousPositioned = overlay.classList.contains('kpzi-anchor-positioned');
  const previousPlacement = overlay.className.match(/(?:^|\s)kpzi-anchor-placement-([^\s]+)/)?.[1];

  anchor.style.setProperty('anchor-name', name);
  overlay.style.setProperty('position-anchor', name);
  if (options.offset === undefined) overlay.style.removeProperty('--kpzi-anchor-offset');
  else overlay.style.setProperty('--kpzi-anchor-offset', options.offset);
  overlay.classList.add('kpzi-anchor-positioned', `kpzi-anchor-placement-${placement}`);

  const native = supportsAnchorPositioning();
  const updateFallback = (): void => {
    if (!native) fallbackPosition(anchor, overlay, placement);
  };
  updateFallback();
  window.addEventListener('resize', updateFallback);
  window.addEventListener('scroll', updateFallback, true);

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
    overlay.style.left = previousLeft;
    overlay.style.top = previousTop;
    overlay.style.right = previousRight;
    overlay.style.bottom = previousBottom;
    overlay.style.maxInlineSize = previousMaxInlineSize;
    overlay.style.maxBlockSize = previousMaxBlockSize;
    window.removeEventListener('resize', updateFallback);
    window.removeEventListener('scroll', updateFallback, true);
    overlay.classList.remove('kpzi-anchor-positioned');
    for (const className of [...overlay.classList]) {
      if (className.startsWith('kpzi-anchor-placement-')) overlay.classList.remove(className);
    }
    if (previousPositioned) overlay.classList.add('kpzi-anchor-positioned');
    if (previousPlacement) overlay.classList.add(`kpzi-anchor-placement-${previousPlacement}`);
  };
};

export { anchorPositioningStyles };
