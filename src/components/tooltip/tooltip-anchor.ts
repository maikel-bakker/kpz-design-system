/**
 * Integration contract for issue #136.
 *
 * `src/core/anchor.ts` is not on this branch yet. Once it lands, replace this no-op adapter with:
 *
 *   import { attachAnchor } from '../../core/anchor';
 *   export const attachTooltipAnchor = attachAnchor;
 *
 * The shared helper owns anchor-name, position-anchor, logical fallbacks, and the 4px offset.
 * Tooltip only supplies the trigger, popover and placement.
 */
export type TooltipAnchorPlacement = 'block-start' | 'block-end' | 'inline-start' | 'inline-end';

export interface TooltipAnchorOptions {
  placement: TooltipAnchorPlacement;
  offset: string;
}

export interface TooltipAnchorHandle {
  dispose(): void;
}

/** Temporary no-op until the shared #136 helper is available on the base branch. */
export const attachTooltipAnchor = (
  _trigger: HTMLElement | null,
  _popover: HTMLElement,
  _options: TooltipAnchorOptions,
): TooltipAnchorHandle => ({ dispose() {} });
