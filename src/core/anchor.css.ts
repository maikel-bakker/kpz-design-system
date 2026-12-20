/**
 * Shared CSS for overlays positioned by `positionAnchor`.
 *
 * The helper owns the anchor-name and position-anchor declarations because those values are
 * generated at runtime. The placement rules stay here so Tooltip, Menu and Popover can adopt the
 * same stylesheet without duplicating the positioning contract.
 */
export const anchorPositioningStyles = `
[data-kpzi-anchor-positioned] {
  position: fixed;
  inset: auto;
  margin: 0;
  max-inline-size: calc(100vw - 2 * var(--kpzi-anchor-offset, var(--kpzi-space-1)));
  max-block-size: calc(100vh - 2 * var(--kpzi-anchor-offset, var(--kpzi-space-1)));
  overflow: auto;
  position-try: flip-block, flip-inline;
}

[data-kpzi-anchor-positioned][data-kpzi-anchor-placement='block-end-start'] {
  inset-block-start: anchor(block-end);
  inset-inline-start: anchor(inline-start);
  margin-block-start: var(--kpzi-anchor-offset, var(--kpzi-space-1));
}

[data-kpzi-anchor-positioned][data-kpzi-anchor-placement='block-end-center'] {
  inset-block-start: anchor(block-end);
  inset-inline-start: anchor(center);
  margin-block-start: var(--kpzi-anchor-offset, var(--kpzi-space-1));
  translate: -50% 0;
}

[data-kpzi-anchor-positioned][data-kpzi-anchor-placement='block-end-end'] {
  inset-block-start: anchor(block-end);
  inset-inline-end: anchor(inline-end);
  margin-block-start: var(--kpzi-anchor-offset, var(--kpzi-space-1));
}

[data-kpzi-anchor-positioned][data-kpzi-anchor-placement='block-start-start'] {
  inset-block-end: anchor(block-start);
  inset-inline-start: anchor(inline-start);
  margin-block-end: var(--kpzi-anchor-offset, var(--kpzi-space-1));
}

[data-kpzi-anchor-positioned][data-kpzi-anchor-placement='block-start-center'] {
  inset-block-end: anchor(block-start);
  inset-inline-start: anchor(center);
  margin-block-end: var(--kpzi-anchor-offset, var(--kpzi-space-1));
  translate: -50% 0;
}

[data-kpzi-anchor-positioned][data-kpzi-anchor-placement='block-start-end'] {
  inset-block-end: anchor(block-start);
  inset-inline-end: anchor(inline-end);
  margin-block-end: var(--kpzi-anchor-offset, var(--kpzi-space-1));
}

[data-kpzi-anchor-positioned][data-kpzi-anchor-placement='inline-end-start'] {
  inset-block-start: anchor(block-start);
  inset-inline-start: anchor(inline-end);
  margin-inline-start: var(--kpzi-anchor-offset, var(--kpzi-space-1));
}

[data-kpzi-anchor-positioned][data-kpzi-anchor-placement='inline-end-center'] {
  inset-block-start: anchor(center);
  inset-inline-start: anchor(inline-end);
  margin-inline-start: var(--kpzi-anchor-offset, var(--kpzi-space-1));
  translate: 0 -50%;
}

[data-kpzi-anchor-positioned][data-kpzi-anchor-placement='inline-end-end'] {
  inset-block-end: anchor(block-end);
  inset-inline-start: anchor(inline-end);
  margin-inline-start: var(--kpzi-anchor-offset, var(--kpzi-space-1));
}

[data-kpzi-anchor-positioned][data-kpzi-anchor-placement='inline-start-start'] {
  inset-block-start: anchor(block-start);
  inset-inline-end: anchor(inline-start);
  margin-inline-end: var(--kpzi-anchor-offset, var(--kpzi-space-1));
}

[data-kpzi-anchor-positioned][data-kpzi-anchor-placement='inline-start-center'] {
  inset-block-start: anchor(center);
  inset-inline-end: anchor(inline-start);
  margin-inline-end: var(--kpzi-anchor-offset, var(--kpzi-space-1));
  translate: 0 -50%;
}

[data-kpzi-anchor-positioned][data-kpzi-anchor-placement='inline-start-end'] {
  inset-block-end: anchor(block-end);
  inset-inline-end: anchor(inline-start);
  margin-inline-end: var(--kpzi-anchor-offset, var(--kpzi-space-1));
}
`;
