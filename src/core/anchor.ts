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

const nativeSupport = (): boolean =>
  typeof CSS !== 'undefined' &&
  typeof CSS.supports === 'function' &&
  CSS.supports('anchor-name: --kpzi-anchor-test');

let supportOverride: boolean | undefined;

/**
 * Forces the positioning path for overlays bound after the call: `false` uses the JavaScript
 * fallback even where CSS anchor positioning is supported, `true` the native path, `undefined`
 * detects support again. For tests and the Storybook "Anchoring" toolbar; not part of the public
 * API.
 *
 * @internal
 */
export const setAnchorPositioningSupport = (supported: boolean | undefined): void => {
  supportOverride = supported;
};

const supportsAnchorPositioning = (): boolean => supportOverride ?? nativeSupport();

const treeScope = (element: Element): Node => element.getRootNode();

/** A rectangle in viewport coordinates, as `getBoundingClientRect()` returns it. */
interface Box {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

/** Where `placeOverlay` puts an overlay, in viewport coordinates. */
export interface KpziOverlayPlacement {
  /** Physical left and top of the overlay's border box. */
  readonly x: number;
  readonly y: number;
  /** True when the placement or one of its flips fits inside the viewport without clamping. */
  readonly fits: boolean;
}

/**
 * Computes an overlay's position: the placement, then the flips in the CSS `position-try` order
 * (block, inline, both), and when none fits the viewport, the placement shifted and clamped into
 * it, at least `offset` from each edge where there is room. Inline sides follow `direction`, the
 * overlay's own. Pure, so the native and the fallback path share it and it is unit tested.
 *
 * @internal
 */
export const placeOverlay = (
  anchor: Box,
  size: { readonly inline: number; readonly block: number },
  placement: KpziAnchorPlacement,
  direction: 'ltr' | 'rtl',
  offset: number,
  viewport: { readonly width: number; readonly height: number },
): KpziOverlayPlacement => {
  const [axis, side, align] = placement.split('-') as ['block' | 'inline', string, string];
  const ltr = direction === 'ltr';
  // Logical coordinates: inline from the viewport's inline-start edge, block from the top.
  const inlineStart = ltr ? anchor.left : viewport.width - anchor.right;
  const inlineEnd = ltr ? anchor.right : viewport.width - anchor.left;
  const { inline: w, block: h } = size;
  const along = (start: number, end: number, extent: number, alignment: string): number =>
    alignment === 'start'
      ? start
      : alignment === 'end'
        ? end - extent
        : (start + end) / 2 - extent / 2;
  const flip = (value: string): string =>
    value === 'start' ? 'end' : value === 'end' ? 'start' : value;

  const candidate = (flipBlock: boolean, flipInline: boolean): [number, number] => {
    if (axis === 'block') {
      const blockSide = flipBlock ? flip(side) : side;
      const b = blockSide === 'end' ? anchor.bottom + offset : anchor.top - offset - h;
      return [along(inlineStart, inlineEnd, w, flipInline ? flip(align) : align), b];
    }
    const inlineSide = flipInline ? flip(side) : side;
    const i = inlineSide === 'end' ? inlineEnd + offset : inlineStart - offset - w;
    return [i, along(anchor.top, anchor.bottom, h, flipBlock ? flip(align) : align)];
  };
  // Half a pixel of tolerance for subpixel layout.
  const inside = ([i, b]: [number, number]): boolean =>
    i >= -0.5 && b >= -0.5 && i + w <= viewport.width + 0.5 && b + h <= viewport.height + 0.5;
  const toPhysical = ([i, b]: [number, number], fits: boolean): KpziOverlayPlacement => ({
    x: ltr ? i : viewport.width - i - w,
    y: b,
    fits,
  });

  const tries: [boolean, boolean][] = [
    [false, false],
    [true, false],
    [false, true],
    [true, true],
  ];
  for (const [flipBlock, flipInline] of tries) {
    const position = candidate(flipBlock, flipInline);
    if (inside(position)) return toPhysical(position, true);
  }
  const clamp = (value: number, extent: number, room: number): number => {
    const margin = Math.min(offset, Math.max(0, (room - extent) / 2));
    return Math.min(Math.max(value, margin), Math.max(margin, room - margin - extent));
  };
  const [i, b] = candidate(false, false);
  return toPhysical([clamp(i, w, viewport.width), clamp(b, h, viewport.height)], false);
};

/** Inline properties the positioner writes when it places the overlay itself. */
const OVERRIDES = [
  'top',
  'left',
  'right',
  'bottom',
  'justify-self',
  'align-self',
  'position-try-fallbacks',
] as const;

/**
 * Whether the overlay's parent (in the flat tree) runs in another direction than the page. Firefox
 * then puts an overlay centred above or below its anchor far off it, often off-screen (#156). The
 * page's direction can come from `<html>` or `<body>`, so a difference from either counts.
 */
const parentDirectionDiffers = (overlay: Element): boolean => {
  const { documentElement, body } = overlay.ownerDocument;
  const parent =
    overlay.assignedSlot ?? overlay.parentElement ?? (overlay.getRootNode() as ShadowRoot).host;
  const [direction, ...page] = [parent, documentElement, body].map(
    (element) => getComputedStyle(element).direction,
  );
  return page.some((value) => value !== direction);
};

/**
 * Binds an anchor element to an overlay in the same tree scope.
 *
 * Where CSS anchor positioning is supported, the shared placement rules place and flip the
 * overlay. Where it is not, or the support check is forced off, a JavaScript fallback computes
 * the same placement and flips. Either way, when no flip fits the viewport, the overlay is shifted
 * and clamped into it (WCAG 1.4.10 Reflow), and its size is capped to the viewport so long content
 * scrolls. It also places overlays centred above or below the anchor whose parent's direction differs
 * from the page's, which Firefox misplaces (#156). The position updates on scroll, on resize and when the anchor or the overlay changes
 * size.
 *
 * The returned disposer stops the updates and restores every inline property and class this
 * helper changed. Cross-shadow-tree pairs warn in development and are left untouched.
 *
 * The overlay must adopt `anchorPositioningStyles` (or `anchorPositioningHostStyles` when it is
 * a custom element's host) for the placement class to have an effect.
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

  const native = supportsAnchorPositioning();
  const name = `--kpzi-anchor-${++anchorId}`;
  const placement = options.placement ?? 'block-end-start';
  const previousAnchorName = anchor.style.getPropertyValue('anchor-name');
  const previousPositionAnchor = overlay.style.getPropertyValue('position-anchor');
  const previousOffset = overlay.style.getPropertyValue('--kpzi-anchor-offset');
  const previousOverrides = OVERRIDES.map(
    (property) => [property, overlay.style.getPropertyValue(property)] as const,
  );
  const previousPositioned = overlay.classList.contains('kpzi-anchor-positioned');
  const previousPlacement = overlay.className.match(/(?:^|\s)kpzi-anchor-placement-([^\s]+)/)?.[1];

  if (native) {
    anchor.style.setProperty('anchor-name', name);
    overlay.style.setProperty('position-anchor', name);
  }
  if (options.offset === undefined) overlay.style.removeProperty('--kpzi-anchor-offset');
  else overlay.style.setProperty('--kpzi-anchor-offset', options.offset);
  overlay.classList.add('kpzi-anchor-positioned', `kpzi-anchor-placement-${placement}`);

  let overridden = false;
  const clearOverrides = (): void => {
    if (!overridden) return;
    overridden = false;
    for (const property of OVERRIDES) overlay.style.removeProperty(property);
  };

  const update = (): void => {
    // A closed popover has no box: nothing to place until it opens (the ResizeObserver fires).
    if (!overlay.isConnected || overlay.getClientRects().length === 0) return;
    const view = overlay.ownerDocument.documentElement;
    const style = getComputedStyle(overlay);
    // The offset is resolved through scroll-margin-top, which the placement rules set to it.
    const offset = Number.parseFloat(style.scrollMarginTop) || 0;
    const result = placeOverlay(
      anchor.getBoundingClientRect(),
      { inline: overlay.offsetWidth, block: overlay.offsetHeight },
      placement,
      style.direction === 'rtl' ? 'rtl' : 'ltr',
      offset,
      { width: view.clientWidth, height: view.clientHeight },
    );
    const nativelyPlaced = !(
      /^block-.*-center$/.test(placement) && parentDirectionDiffers(overlay)
    );
    if (native && result.fits && nativelyPlaced) {
      clearOverrides();
      return;
    }
    overridden = true;
    overlay.style.setProperty('top', `${result.y}px`);
    overlay.style.setProperty('left', `${result.x}px`);
    overlay.style.setProperty('right', 'auto');
    overlay.style.setProperty('bottom', 'auto');
    overlay.style.setProperty('justify-self', 'normal');
    overlay.style.setProperty('align-self', 'normal');
    overlay.style.setProperty('position-try-fallbacks', 'none');
  };

  const view = overlay.ownerDocument.defaultView ?? window;
  const resizeObserver = new ResizeObserver(update);
  resizeObserver.observe(anchor);
  resizeObserver.observe(overlay);
  view.addEventListener('scroll', update, { capture: true, passive: true });
  view.addEventListener('resize', update, { passive: true });
  overlay.addEventListener('toggle', update);

  let disposed = false;
  return () => {
    if (disposed) return;
    disposed = true;
    resizeObserver.disconnect();
    view.removeEventListener('scroll', update, { capture: true });
    view.removeEventListener('resize', update);
    overlay.removeEventListener('toggle', update);

    if (native) {
      if (previousAnchorName) anchor.style.setProperty('anchor-name', previousAnchorName);
      else anchor.style.removeProperty('anchor-name');
      if (previousPositionAnchor)
        overlay.style.setProperty('position-anchor', previousPositionAnchor);
      else overlay.style.removeProperty('position-anchor');
    }
    if (previousOffset) overlay.style.setProperty('--kpzi-anchor-offset', previousOffset);
    else overlay.style.removeProperty('--kpzi-anchor-offset');
    for (const [property, value] of previousOverrides) {
      if (value) overlay.style.setProperty(property, value);
      else overlay.style.removeProperty(property);
    }
    overlay.classList.remove('kpzi-anchor-positioned');
    for (const className of [...overlay.classList]) {
      if (className.startsWith('kpzi-anchor-placement-')) overlay.classList.remove(className);
    }
    if (previousPositioned) overlay.classList.add('kpzi-anchor-positioned');
    if (previousPlacement) overlay.classList.add(`kpzi-anchor-placement-${previousPlacement}`);
  };
};

export { anchorPositioningHostStyles, anchorPositioningStyles };
