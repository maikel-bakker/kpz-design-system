/**
 * Shared CSS for overlays positioned by `positionAnchor`.
 *
 * The helper owns the anchor-name and position-anchor declarations because those values are
 * generated at runtime. The placement rules stay here so Tooltip, Menu and Popover can adopt the
 * same stylesheet without duplicating the positioning contract.
 */
export const anchorPositioningStyles = `
.kpzi-anchor-positioned {
  position: fixed;
  inset: auto;
  margin: 0;
  max-inline-size: 100%;
  max-block-size: 100%;
  overflow: auto;
  position-try: flip-block, flip-inline;
}

[.kpzi-anchor-positioned.kpzi-anchor-placement-block-end-start] {
  inset-block-start: calc(anchor(end) + var(--kpzi-anchor-offset, var(--kpzi-space-1)));
  inset-inline-start: anchor(start);
}

[.kpzi-anchor-positioned.kpzi-anchor-placement-block-end-center] {
  inset-block-start: calc(anchor(end) + var(--kpzi-anchor-offset, var(--kpzi-space-1)));
  inset-inline-start: anchor(center);
  justify-self: anchor-center;
}

[.kpzi-anchor-positioned.kpzi-anchor-placement-block-end-end] {
  inset-block-start: calc(anchor(end) + var(--kpzi-anchor-offset, var(--kpzi-space-1)));
  inset-inline-end: anchor(end);
}

[.kpzi-anchor-positioned.kpzi-anchor-placement-block-start-start] {
  inset-block-end: calc(anchor(start) + var(--kpzi-anchor-offset, var(--kpzi-space-1)));
  inset-inline-start: anchor(start);
}

[.kpzi-anchor-positioned.kpzi-anchor-placement-block-start-center] {
  inset-block-end: calc(anchor(start) + var(--kpzi-anchor-offset, var(--kpzi-space-1)));
  inset-inline-start: anchor(center);
  justify-self: anchor-center;
}

[.kpzi-anchor-positioned.kpzi-anchor-placement-block-start-end] {
  inset-block-end: calc(anchor(start) + var(--kpzi-anchor-offset, var(--kpzi-space-1)));
  inset-inline-end: anchor(end);
}

[.kpzi-anchor-positioned.kpzi-anchor-placement-inline-end-start] {
  inset-block-start: anchor(start);
  inset-inline-start: calc(anchor(end) + var(--kpzi-anchor-offset, var(--kpzi-space-1)));
}

[.kpzi-anchor-positioned.kpzi-anchor-placement-inline-end-center] {
  inset-block-start: anchor(center);
  inset-inline-start: calc(anchor(end) + var(--kpzi-anchor-offset, var(--kpzi-space-1)));
  align-self: anchor-center;
}

[.kpzi-anchor-positioned.kpzi-anchor-placement-inline-end-end] {
  inset-block-end: anchor(end);
  inset-inline-start: calc(anchor(end) + var(--kpzi-anchor-offset, var(--kpzi-space-1)));
}

[.kpzi-anchor-positioned.kpzi-anchor-placement-inline-start-start] {
  inset-block-start: anchor(start);
  inset-inline-end: calc(anchor(start) + var(--kpzi-anchor-offset, var(--kpzi-space-1)));
}

[.kpzi-anchor-positioned.kpzi-anchor-placement-inline-start-center] {
  inset-block-start: anchor(center);
  inset-inline-end: calc(anchor(start) + var(--kpzi-anchor-offset, var(--kpzi-space-1)));
  align-self: anchor-center;
}

[.kpzi-anchor-positioned.kpzi-anchor-placement-inline-start-end] {
  inset-block-end: anchor(end);
  inset-inline-end: calc(anchor(start) + var(--kpzi-anchor-offset, var(--kpzi-space-1)));
}
`;
