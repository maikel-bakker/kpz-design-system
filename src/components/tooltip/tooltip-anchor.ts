import { positionAnchor, type KpziAnchorPlacement } from '../../core/anchor';

export type TooltipAnchorPlacement = 'block-start' | 'block-end' | 'inline-start' | 'inline-end';

export interface TooltipAnchorOptions {
  placement: TooltipAnchorPlacement;
  offset: string;
}

export interface TooltipAnchorHandle {
  dispose(): void;
}

export const attachTooltipAnchor = (
  trigger: HTMLElement | null,
  popover: HTMLElement,
  options: TooltipAnchorOptions,
): TooltipAnchorHandle => {
  if (!trigger) return { dispose() {} };
  const placement = `${options.placement}-center` as KpziAnchorPlacement;
  return { dispose: positionAnchor(trigger, popover, { placement, offset: options.offset }) };
};
