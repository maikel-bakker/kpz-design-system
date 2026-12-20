import {
  KpziComponentObject,
  normaliseText,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_TOOLTIP_TAG } from './index';
import type { KpziTooltip, KpziTooltipPlacement, KpziTooltipVariant } from './kpzi-tooltip';

/**
 * Component object for `<kpzi-tooltip>` (see `src/testing/kpzi-component-object.ts` and
 * `.agents/skills/interaction-testing/SKILL.md`). Queries and actions only; no assertions.
 *
 * Finders use the tooltip text because a tooltip is not focusable and its role is exposed by the
 * host popover. Actions target the trigger, which is what the user actually hovers or focuses.
 */
export class KpziTooltipObject extends KpziComponentObject<KpziTooltip> {
  static readonly tag = KPZI_TOOLTIP_TAG;

  // ---- Finders ----

  /** Every `<kpzi-tooltip>` inside `root`, in document order. */
  static all(root: ParentNode, options: KpziFindOptions = {}): KpziTooltipObject[] {
    return [...root.querySelectorAll<KpziTooltip>(KPZI_TOOLTIP_TAG)].map(
      (host) => new KpziTooltipObject(host, options.user),
    );
  }

  /** The one `<kpzi-tooltip>` in `root` whose text matches `text`. Throws when there is not exactly one. */
  static get(
    root: ParentNode,
    text: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziTooltipObject {
    return pickOne(
      KpziTooltipObject.all(root, options),
      (o) => o.text,
      text,
      `<${KPZI_TOOLTIP_TAG}>`,
    );
  }

  /** Like `get`, but waits for the element to appear. */
  static find(
    root: ParentNode,
    text: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziTooltipObject> {
    return waitForObject(() => KpziTooltipObject.get(root, text, options), options.timeout);
  }

  /** Wraps an existing host element. */
  static of(host: KpziTooltip, user?: KpziUser): KpziTooltipObject {
    return new KpziTooltipObject(host, user);
  }

  // ---- Queries ----

  /** The inner native `<div>`. */
  get inner(): HTMLElement {
    const inner = this.shadow.querySelector<HTMLElement>('.kpzi-tooltip');
    if (!inner) throw new Error('<kpzi-tooltip> rendered no inner element.');
    return inner;
  }

  /** Visible text (the default slot). */
  get text(): string {
    return normaliseText(this.host.textContent);
  }

  get variant(): KpziTooltipVariant {
    return this.host.variant;
  }

  get placement(): KpziTooltipPlacement {
    return this.host.placement;
  }

  get isOpen(): boolean {
    return this.host.matches(':popover-open');
  }

  get trigger(): HTMLElement {
    const id = this.host.for;
    const root = this.host.getRootNode() as Document | ShadowRoot;
    const trigger = root.querySelector<HTMLElement>(`#${CSS.escape(id)}`);
    if (!trigger) throw new Error(`<kpzi-tooltip> trigger #${id} was not found.`);
    return trigger;
  }

  get describedBy(): string {
    return this.trigger.getAttribute('aria-describedby') ?? '';
  }

  async hoverTrigger(): Promise<void> {
    await this.user.hover(this.trigger);
  }

  async unhoverTrigger(): Promise<void> {
    await this.user.unhover(this.trigger);
  }

  async focusTrigger(): Promise<void> {
    await this.user.tab();
  }

  async pressEscape(): Promise<void> {
    await this.user.keyboard('{Escape}');
  }

  hide(): void {
    this.host.hide();
  }

  /** The tooltip's rendered box (the host is the popover). */
  get rect(): DOMRect {
    return this.host.getBoundingClientRect();
  }

  /** The trigger's rendered box. */
  get triggerRect(): DOMRect {
    return this.trigger.getBoundingClientRect();
  }

  /** The rendered opacity of the visual surface, once its transition has finished. */
  async settledOpacity(): Promise<number> {
    await Promise.all(this.inner.getAnimations().map((animation) => animation.finished));
    return Number(getComputedStyle(this.inner).opacity);
  }

  /** Points the tooltip at another trigger id, as an app setting `for` would. */
  setFor(id: string): void {
    this.host.for = id;
  }

  /** Asks the tooltip to open now, as focusing its trigger would. */
  show(): void {
    this.host.show();
  }

  // ---- Actions ----
}
