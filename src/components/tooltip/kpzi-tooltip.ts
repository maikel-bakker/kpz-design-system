import { KpziElement, oneOf, str } from '../../core';
import { TOOLTIP_VARIANTS, tooltipHostStyles, tooltipStyles } from './kpzi-tooltip.css';
import { attachTooltipAnchor, type TooltipAnchorHandle } from './tooltip-anchor';

export type KpziTooltipVariant = (typeof TOOLTIP_VARIANTS)[number];
export type KpziTooltipPlacement = 'block-start' | 'block-end' | 'inline-start' | 'inline-end';

export const KPZI_TOOLTIP_DEFAULT_VARIANT: KpziTooltipVariant = 'default';

let nextGeneratedId = 0;

/** Public attribute/property API for `<kpzi-tooltip>`. */
export const tooltipProps = {
  /** Id of the trigger in the same tree scope. */
  for: str(),
  /** Logical placement passed to the shared anchor helper. */
  placement: oneOf(
    ['block-start', 'block-end', 'inline-start', 'inline-end'] as const,
    'block-start',
  ),
  /** Hover delay in milliseconds. Focus opens immediately. */
  // Numeric values are parsed from string attributes locally because the shared numeric prop
  // helper is part of the unmerged Progress work, not this Tooltip branch.
  showDelay: str('500'),
  /** Delay before hiding after pointer leave. */
  hideDelay: str('100'),
  /** Placeholder variant. Invalid values fall back to `default`. */
  variant: oneOf(TOOLTIP_VARIANTS, KPZI_TOOLTIP_DEFAULT_VARIANT),
};

/**
 * Plain, text-only tooltip for a labelled-by-description control.
 *
 * @slot - One-line text content.
 * @csspart tooltip - The inner visual element.
 * @fires open - After the tooltip opens.
 * @fires close - After the tooltip hides.
 */
export class KpziTooltip extends KpziElement({
  props: tooltipProps,
  styles: [tooltipStyles, tooltipHostStyles],
  shadow: { mode: 'open' },
}) {
  readonly #inner: HTMLElement;
  #trigger: HTMLElement | null = null;
  #anchor: TooltipAnchorHandle | null = null;
  #showTimer: number | undefined;
  #hideTimer: number | undefined;
  #open = false;
  #describedId = '';

  get #triggerId(): string {
    return (this as unknown as { for: string }).for;
  }

  get #showDelayMs(): number {
    return this.#milliseconds((this as unknown as { showDelay: string }).showDelay, 500);
  }

  get #hideDelayMs(): number {
    return this.#milliseconds((this as unknown as { hideDelay: string }).hideDelay, 100);
  }

  #milliseconds(value: string, fallback: number): number {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
  }

  constructor() {
    super();
    const inner = document.createElement('div');
    inner.className = 'kpzi-tooltip';
    inner.setAttribute('part', 'tooltip');
    inner.append(document.createElement('slot'));
    this.renderRoot.append(inner);
    this.#inner = inner;
    this.updateAll();
  }

  connectedCallback(): void {
    this.id ||= `kpzi-tooltip-${++nextGeneratedId}`;
    this.setAttribute('role', 'tooltip');
    this.setAttribute('popover', 'manual');
    this.setAttribute('aria-hidden', 'true');
    this.#syncTrigger();
  }

  disconnectedCallback(): void {
    this.#clearTimers();
    this.#detachTrigger();
    this.#anchor?.dispose();
    this.#anchor = null;
  }

  /** Shows the tooltip. Focus-triggered calls bypass the hover delay. */
  show(immediate = true): void {
    this.#clearTimers();
    if (this.#open) return;
    if (!immediate) {
      this.#showTimer = window.setTimeout(() => this.show(), this.#showDelayMs);
      return;
    }
    this.#syncTrigger();
    this.#anchor?.dispose();
    this.#anchor = attachTooltipAnchor(this.#trigger, this, {
      placement: this.placement,
      offset: 'var(--kpzi-space-1)',
    });
    if (typeof this.showPopover === 'function') this.showPopover();
    this.removeAttribute('aria-hidden');
    this.#open = true;
    this.dispatchEvent(new Event('open'));
  }

  /** Hides the tooltip without moving focus. */
  hide(): void {
    this.#clearTimers();
    if (!this.#open && !this.matches(':popover-open')) return;
    if (typeof this.hidePopover === 'function' && this.matches(':popover-open')) this.hidePopover();
    this.setAttribute('aria-hidden', 'true');
    this.#open = false;
    this.#anchor?.dispose();
    this.#anchor = null;
    this.dispatchEvent(new Event('close'));
  }

  protected override update(): void {
    this.#inner.className = `kpzi-tooltip kpzi-tooltip--${this.variant}`;
    this.#syncTrigger();
  }

  #syncTrigger(): void {
    const root = this.getRootNode() as Document | ShadowRoot;
    const id = this.#triggerId;
    const trigger = id ? root.querySelector<HTMLElement>(`#${CSS.escape(id)}`) : null;
    if (trigger === this.#trigger) return;
    this.#detachTrigger();
    this.#trigger = trigger;
    if (!trigger) return;
    trigger.addEventListener('pointerenter', this.#onPointerEnter);
    trigger.addEventListener('pointerleave', this.#onPointerLeave);
    trigger.addEventListener('focusin', this.#onFocusIn);
    trigger.addEventListener('focusout', this.#onFocusOut);
    this.#describedId = this.id;
    const describedBy = new Set(
      (trigger.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean),
    );
    describedBy.add(this.#describedId);
    trigger.setAttribute('aria-describedby', [...describedBy].join(' '));
    this.addEventListener('pointerenter', this.#onTooltipEnter);
    this.addEventListener('pointerleave', this.#onTooltipLeave);
    document.addEventListener('keydown', this.#onKeyDown, { capture: true });
  }

  #detachTrigger(): void {
    const trigger = this.#trigger;
    if (trigger) {
      trigger.removeEventListener('pointerenter', this.#onPointerEnter);
      trigger.removeEventListener('pointerleave', this.#onPointerLeave);
      trigger.removeEventListener('focusin', this.#onFocusIn);
      trigger.removeEventListener('focusout', this.#onFocusOut);
      if (this.#describedId) {
        const values = (trigger.getAttribute('aria-describedby') ?? '')
          .split(/\s+/)
          .filter((value) => value && value !== this.#describedId);
        if (values.length) trigger.setAttribute('aria-describedby', values.join(' '));
        else trigger.removeAttribute('aria-describedby');
      }
    }
    this.removeEventListener('pointerenter', this.#onTooltipEnter);
    this.removeEventListener('pointerleave', this.#onTooltipLeave);
    document.removeEventListener('keydown', this.#onKeyDown, { capture: true });
    this.#trigger = null;
    this.#describedId = '';
  }

  #clearTimers(): void {
    if (this.#showTimer !== undefined) window.clearTimeout(this.#showTimer);
    if (this.#hideTimer !== undefined) window.clearTimeout(this.#hideTimer);
    this.#showTimer = undefined;
    this.#hideTimer = undefined;
  }

  #scheduleHide = (): void => {
    this.#clearTimers();
    this.#hideTimer = window.setTimeout(() => this.hide(), this.#hideDelayMs);
  };

  #onPointerEnter = (): void => {
    this.#clearTimers();
    this.show(false);
  };
  #onPointerLeave = (): void => this.#scheduleHide();
  #onFocusIn = (): void => this.show();
  #onFocusOut = (): void => this.#scheduleHide();
  #onTooltipEnter = (): void => this.#clearTimers();
  #onTooltipLeave = (): void => this.#scheduleHide();
  #onKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && this.#open) {
      event.stopPropagation();
      event.preventDefault();
      this.hide();
    }
  };
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-tooltip': KpziTooltip;
  }
}
