/**
 * Shared CSS for overlays positioned by `positionAnchor`.
 *
 * The helper owns the anchor-name and position-anchor declarations because those values are
 * generated at runtime. Where anchor positioning is unsupported the `anchor()` declarations are
 * dropped and the helper's fallback sets the position inline; it does the same, in every browser,
 * when no `position-try` option fits the viewport (#172) and for a centred overlay whose parent's
 * direction differs from the page's (#156). The placement rules stay here so Tooltip, Menu and
 * Popover can adopt the same stylesheet without duplicating the positioning contract.
 */
export const anchorPositioningStyles = `
.kpzi-anchor-positioned {
  position: fixed;
  inset: auto;
  margin: 0;
  max-inline-size: 100%;
  max-block-size: 100%;
  overflow: auto;
  position-try: flip-block, flip-inline, flip-block flip-inline;
  /* Not for scrolling: positionAnchor() reads the resolved offset from it. */
  scroll-margin: var(--kpzi-anchor-offset, var(--kpzi-space-1));
}

.kpzi-anchor-positioned.kpzi-anchor-placement-block-end-start {
  inset-block-start: calc(anchor(self-end) + var(--kpzi-anchor-offset, var(--kpzi-space-1)));
  inset-inline-start: anchor(self-start);
}

.kpzi-anchor-positioned.kpzi-anchor-placement-block-end-center {
  inset-block-start: calc(anchor(self-end) + var(--kpzi-anchor-offset, var(--kpzi-space-1)));
  justify-self: anchor-center;
}

.kpzi-anchor-positioned.kpzi-anchor-placement-block-end-end {
  inset-block-start: calc(anchor(self-end) + var(--kpzi-anchor-offset, var(--kpzi-space-1)));
  inset-inline-end: anchor(self-end);
}

.kpzi-anchor-positioned.kpzi-anchor-placement-block-start-start {
  inset-block-end: calc(anchor(self-start) + var(--kpzi-anchor-offset, var(--kpzi-space-1)));
  inset-inline-start: anchor(self-start);
}

.kpzi-anchor-positioned.kpzi-anchor-placement-block-start-center {
  inset-block-end: calc(anchor(self-start) + var(--kpzi-anchor-offset, var(--kpzi-space-1)));
  justify-self: anchor-center;
}

.kpzi-anchor-positioned.kpzi-anchor-placement-block-start-end {
  inset-block-end: calc(anchor(self-start) + var(--kpzi-anchor-offset, var(--kpzi-space-1)));
  inset-inline-end: anchor(self-end);
}

.kpzi-anchor-positioned.kpzi-anchor-placement-inline-end-start {
  inset-block-start: anchor(self-start);
  inset-inline-start: calc(anchor(self-end) + var(--kpzi-anchor-offset, var(--kpzi-space-1)));
}

.kpzi-anchor-positioned.kpzi-anchor-placement-inline-end-center {
  inset-inline-start: calc(anchor(self-end) + var(--kpzi-anchor-offset, var(--kpzi-space-1)));
  align-self: anchor-center;
}

.kpzi-anchor-positioned.kpzi-anchor-placement-inline-end-end {
  inset-block-end: anchor(self-end);
  inset-inline-start: calc(anchor(self-end) + var(--kpzi-anchor-offset, var(--kpzi-space-1)));
}

.kpzi-anchor-positioned.kpzi-anchor-placement-inline-start-start {
  inset-block-start: anchor(self-start);
  inset-inline-end: calc(anchor(self-start) + var(--kpzi-anchor-offset, var(--kpzi-space-1)));
}

.kpzi-anchor-positioned.kpzi-anchor-placement-inline-start-center {
  inset-inline-end: calc(anchor(self-start) + var(--kpzi-anchor-offset, var(--kpzi-space-1)));
  align-self: anchor-center;
}

.kpzi-anchor-positioned.kpzi-anchor-placement-inline-start-end {
  inset-block-end: anchor(self-end);
  inset-inline-end: calc(anchor(self-start) + var(--kpzi-anchor-offset, var(--kpzi-space-1)));
}
`;

/**
 * The same rules for a component whose host element is the overlay (Tooltip, Menu, Popover):
 * `positionAnchor` puts the classes on the host, which the host's own shadow styles can only
 * select through `:host(…)`. Adopt this in the shadow root instead of `anchorPositioningStyles`.
 */
export const anchorPositioningHostStyles = anchorPositioningStyles.replace(
  /^(\.kpzi-anchor-positioned[^{]*?)\s*\{/gm,
  (_match, selector: string) => `:host(${selector.trim()}) {`,
);
