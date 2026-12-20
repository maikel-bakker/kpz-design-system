/** Shadow-only styles for the host popover. */
import tooltipLayerStyles from './tooltip.css?inline';
import { anchorPositioningHostStyles } from '../../core/anchor';

export const TOOLTIP_VARIANTS = ['default'] as const;

/** The HTML/CSS layer, adopted first and unchanged. */
export const tooltipStyles: string = tooltipLayerStyles;

/**
 * The host is the popover so `aria-describedby` can reference it from the light-DOM trigger. That
 * puts the open state and the anchor placement classes on the host, which only `:host(…)` can
 * select from here, so both live in this sheet rather than the HTML/CSS layer.
 */
export const tooltipHostStyles = `
:host {
  display: block;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  overflow: visible;
}

:host([hidden]),
:host(:not(:popover-open)) {
  display: none;
}

/* The layer reveals .kpzi-tooltip[popover]:popover-open; here the popover is the host. */
:host(:popover-open) .kpzi-tooltip {
  opacity: 1;
  translate: 0 0;
  transition-duration: var(--kpzi-tooltip-enter-duration);
  transition-timing-function: var(--kpzi-tooltip-enter-easing);
}

@starting-style {
  :host(:popover-open) .kpzi-tooltip {
    opacity: 0;
    translate: 0 var(--kpzi-tooltip-enter-offset);
  }
}

${anchorPositioningHostStyles}
`;
