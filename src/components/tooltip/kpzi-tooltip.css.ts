/** Shadow-only styles for the host popover. */
import tooltipLayerStyles from './tooltip.css?inline';
import { anchorPositioningStyles } from '../../core/anchor';

export const TOOLTIP_VARIANTS = ['default'] as const;

/** The HTML/CSS layer, adopted first. */
export const tooltipStyles: string = `${tooltipLayerStyles}\n${anchorPositioningStyles}`;

/** The host is the popover so `aria-describedby` can reference it from the light-DOM trigger. */
export const tooltipHostStyles = `
:host {
  display: block;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
}

:host([hidden]),
:host(:not(:popover-open)) {
  display: none;
}

`;
