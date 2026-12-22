import {
  KpziComponentObject,
  normaliseText,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_POPOVER_TAG } from './index';
import type { KpziPopover } from './kpzi-popover';

/** The focused element, followed into open shadow roots. */
export function deepActiveElement(): Element | null {
  let active = document.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  return active;
}

/** True when `node` is `ancestor` or inside it, crossing shadow boundaries to their hosts. */
function isInside(node: Node | null, ancestor: Node): boolean {
  while (node) {
    if (node === ancestor) return true;
    node = node instanceof ShadowRoot ? node.host : node.parentNode;
  }
  return false;
}

/**
 * Component object for `<kpzi-popover>` (see `src/testing/kpzi-component-object.ts` and
 * `.agents/skills/interaction-testing/SKILL.md`). Queries and actions only; no assertions.
 *
 * Find a popover by its accessible name (the heading, or `label`), open or not:
 *
 * ```ts
 * const popover = KpziPopoverObject.get(canvasElement, 'Shared drafts', { user: userEvent });
 * await popover.clickTrigger();
 * await popover.waitForOpen();
 * await popover.pressEscape();
 * await expect(popover.triggerHasFocus).toBe(true);
 * ```
 *
 * The trigger is found the way the popover finds it (wrapped in `slot="trigger"`, or named by
 * `for`). Actions hit what a user hits: the inner native `<button>` of a `<kpzi-button>` or
 * `<kpzi-icon-button>` trigger. Controls in the body are slotted light DOM: reach them with their
 * own component objects, or `bodyLink`.
 */
export class KpziPopoverObject extends KpziComponentObject<KpziPopover> {
  static readonly tag = KPZI_POPOVER_TAG;

  // ---- Finders ----

  /** Every `<kpzi-popover>` inside `root`, in document order. */
  static all(root: ParentNode, options: KpziFindOptions = {}): KpziPopoverObject[] {
    return [...root.querySelectorAll<KpziPopover>(KPZI_POPOVER_TAG)].map(
      (host) => new KpziPopoverObject(host, options.user),
    );
  }

  /**
   * The one `<kpzi-popover>` in `root` whose accessible name matches `name` (exact string or
   * RegExp). Throws, listing the names found, when there is not exactly one.
   */
  static get(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziPopoverObject {
    return pickOne(
      KpziPopoverObject.all(root, options),
      (o) => o.accessibleName,
      name,
      `<${KPZI_POPOVER_TAG}>`,
    );
  }

  /** Like `get`, but waits for the element to appear. */
  static find(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziPopoverObject> {
    return waitForObject(() => KpziPopoverObject.get(root, name, options), options.timeout);
  }

  /** Wraps an existing host element. */
  static of(host: KpziPopover, user?: KpziUser): KpziPopoverObject {
    return new KpziPopoverObject(host, user);
  }

  // ---- Queries ----

  /** The `.kpzi-popover` container: the element with `role="dialog"` and the visible surface. */
  get dialog(): HTMLElement {
    const dialog = this.shadow.querySelector<HTMLElement>('.kpzi-popover');
    if (!dialog) throw new Error('<kpzi-popover> rendered no .kpzi-popover container.');
    return dialog;
  }

  /** The element with the `popover` attribute: the container when wrapping, the host with `for`. */
  get popoverElement(): HTMLElement {
    return this.host.hasAttribute('popover') ? this.host : this.dialog;
  }

  /** `wrap` when the trigger is slotted, `for` when it is named by `for`, `null` when none. */
  get mode(): 'wrap' | 'for' | null {
    const trigger = this.host.trigger;
    if (!trigger) return null;
    return trigger.parentElement === this.host ? 'wrap' : 'for';
  }

  /** The `<h2>` that shows the heading. */
  get headingElement(): HTMLHeadingElement {
    const heading = this.shadow.querySelector<HTMLHeadingElement>('h2');
    if (!heading) throw new Error('<kpzi-popover> rendered no heading element.');
    return heading;
  }

  /** The `role` of the container. */
  get role(): string {
    return this.dialog.getAttribute('role') ?? '';
  }

  /** Accessible name: the heading `aria-labelledby` points to, or `aria-label`. */
  get accessibleName(): string {
    const dialog = this.dialog;
    const ids = dialog.getAttribute('aria-labelledby')?.split(/\s+/) ?? [];
    if (ids.length > 0) {
      return normaliseText(
        ids.map((id) => this.shadow.getElementById(id)?.textContent ?? '').join(' '),
      );
    }
    return normaliseText(dialog.getAttribute('aria-label'));
  }

  /** True while the popover is open (in the top layer). */
  get isOpen(): boolean {
    return this.popoverElement.matches(':popover-open');
  }

  /** The host's reflected `open` attribute. */
  get hasOpenAttribute(): boolean {
    return this.host.hasAttribute('open');
  }

  /** The trigger element (the host of a KPZI button), or `null`. */
  get trigger(): HTMLElement | null {
    return this.host.trigger;
  }

  /** What the user presses: the trigger, or the inner native button of a KPZI button. */
  get triggerControl(): HTMLElement {
    const trigger = this.trigger;
    if (!trigger) throw new Error('<kpzi-popover> has no trigger.');
    return trigger.shadowRoot?.querySelector<HTMLElement>('button') ?? trigger;
  }

  /** The trigger's `aria-expanded`, or `null` when it has none. */
  get triggerExpanded(): string | null {
    return this.triggerControl.getAttribute('aria-expanded');
  }

  /** Popup type exposed by the control. */
  get triggerHasPopup(): string | null {
    return this.triggerControl.getAttribute('aria-haspopup');
  }

  /** The trigger's `aria-controls`, or `null`. */
  get triggerControls(): string | null {
    return this.triggerControl.getAttribute('aria-controls');
  }

  /** The element keyboard focus is on, followed into shadow roots. */
  get focusedElement(): Element | null {
    return deepActiveElement();
  }

  /** True when focus is on the trigger (or the inner button of a KPZI button trigger). */
  get triggerHasFocus(): boolean {
    const trigger = this.trigger;
    return trigger !== null && isInside(deepActiveElement(), trigger);
  }

  /** True when focus is inside the popover: its container or its slotted content, not the trigger. */
  get containsFocus(): boolean {
    const active = deepActiveElement();
    const trigger = this.trigger;
    return isInside(active, this.host) && !(trigger && isInside(active, trigger));
  }

  /** True when focus is on the container itself (nothing focusable inside). */
  get containerHasFocus(): boolean {
    return deepActiveElement() === this.dialog;
  }

  /** True when the container shows its keyboard focus ring. */
  get containerIsFocusVisible(): boolean {
    return this.dialog.matches(':focus-visible');
  }

  /** The first link in the body (slotted light DOM), or `null`. */
  get bodyLink(): HTMLAnchorElement | null {
    return this.host.querySelector<HTMLAnchorElement>(':scope > a[href], :scope > * a[href]');
  }

  /** The visible surface's box, in viewport coordinates. */
  get popoverRect(): DOMRect {
    return this.dialog.getBoundingClientRect();
  }

  /** The trigger's box, in viewport coordinates. */
  get triggerRect(): DOMRect {
    const trigger = this.trigger;
    if (!trigger) throw new Error('<kpzi-popover> has no trigger.');
    return trigger.getBoundingClientRect();
  }

  /** The container's computed style, for rendered-output checks. */
  get computedStyle(): CSSStyleDeclaration {
    return getComputedStyle(this.dialog);
  }

  /** True when the actions row is rendered (it is hidden when the `actions` slot is empty). */
  get actionsShown(): boolean {
    const actions = this.shadow.querySelector<HTMLElement>('[part~="actions"]');
    return actions !== null && getComputedStyle(actions).display !== 'none';
  }

  // ---- Actions ----

  /** Changes the externally associated trigger, as an application can. */
  useTrigger(id: string): void {
    this.host.setAttribute('for', id);
  }

  /** Reads the native control of a formerly associated trigger. */
  triggerStateOf(id: string): [string | null, string | null] {
    const trigger = this.host.ownerDocument.getElementById(id);
    const control = trigger?.shadowRoot?.querySelector('button') ?? trigger;
    return [
      control?.getAttribute('aria-expanded') ?? null,
      control?.getAttribute('aria-haspopup') ?? null,
    ];
  }

  disconnectAndReconnect(): [string | null, string | null] {
    const parent = this.host.parentNode;
    const next = this.host.nextSibling;
    const control = this.triggerControl;
    this.host.remove();
    const state: [string | null, string | null] = [
      control.getAttribute('aria-expanded'),
      control.getAttribute('aria-haspopup'),
    ];
    parent?.insertBefore(this.host, next);
    return state;
  }

  /** Clicks the trigger with the pointer. */
  async clickTrigger(): Promise<void> {
    await this.user.click(this.triggerControl);
  }

  /** Moves keyboard focus to the trigger. */
  focusTrigger(): Promise<void> {
    // user-event's Tab does not walk into shadow roots, so focus the trigger directly
    // (delegatesFocus moves it to the inner button of a KPZI button).
    this.trigger?.focus();
    return Promise.resolve();
  }

  /** Focuses the trigger and presses Enter. */
  async pressEnterOnTrigger(): Promise<void> {
    await this.focusTrigger();
    await this.user.keyboard('{Enter}');
  }

  /** Focuses the trigger and presses Space. */
  async pressSpaceOnTrigger(): Promise<void> {
    await this.focusTrigger();
    await this.user.keyboard(' ');
  }

  /** Presses Escape where focus is. */
  async pressEscape(): Promise<void> {
    await this.user.keyboard('{Escape}');
  }

  /** Presses Tab where focus is. */
  async pressTab(): Promise<void> {
    await this.user.tab();
  }

  /** Clicks the page outside the popover and trigger, near the bottom-end corner of the viewport. */
  async clickOutside(): Promise<void> {
    await this.user.pointer({
      keys: '[MouseLeft]',
      target: document.body,
      coords: { clientX: window.innerWidth - 2, clientY: window.innerHeight - 2 },
    });
  }

  /** Clicks inside the popover, on its heading (or its container when there is no heading). */
  async clickInside(): Promise<void> {
    const heading = this.headingElement;
    await this.user.click(heading.hidden ? this.dialog : heading);
  }

  /** Waits until the popover is open. */
  waitForOpen(timeout?: number): Promise<void> {
    return waitForObject(() => {
      if (!this.isOpen) throw new Error('<kpzi-popover> is not open.');
    }, timeout);
  }

  /** Waits until the popover is closed. */
  waitForClosed(timeout?: number): Promise<void> {
    return waitForObject(() => {
      if (this.isOpen) throw new Error('<kpzi-popover> is still open.');
    }, timeout);
  }
}
