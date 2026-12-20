/** Shadow-only styles for the host popover. */
import tooltipLayerStyles from './tooltip.css?inline';

export const TOOLTIP_VARIANTS = ['default'] as const;

/** The HTML/CSS layer, adopted first. */
export const tooltipStyles: string = tooltipLayerStyles;

/** The host is the popover so `aria-describedby` can reference it from the light-DOM trigger. */
export const tooltipHostStyles = `
:host {
  display: block;
  position: fixed;
  inset-block-start: var(--kpzi-tooltip-fallback-inset-block-start);
  inset-inline-start: 50%;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: var(--kpzi-tooltip-radius);
  background: var(--kpzi-tooltip-background);
  box-shadow: var(--kpzi-tooltip-elevation);
  color: var(--kpzi-tooltip-text);
  translate: -50% 0;
}

:host([hidden]),
:host(:not(:popover-open)) {
  display: none;
}

:host(:popover-open) .kpzi-tooltip {
  opacity: 1;
  translate: 0 0;
  background: transparent;
  box-shadow: none;
}
`;
