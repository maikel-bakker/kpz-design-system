import {
  KpziComponentObject,
  normaliseText,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_ICON_BUTTON_TAG } from './index';
import type { KpziIconButton, KpziIconButtonType, KpziIconButtonVariant } from './kpzi-icon-button';

/**
 * Component object for `<kpzi-icon-button>` (see `src/testing/kpzi-component-object.ts` and
 * `.agents/skills/interaction-testing/SKILL.md`). Queries and actions only; no assertions.
 *
 * An icon button has no visible text, so it is found by its accessible name (the `label`):
 *
 * ```ts
 * const favourite = KpziIconButtonObject.get(canvasElement, 'Favourite', { user: userEvent });
 * await favourite.click();
 * await expect(favourite.isPressed).toBe(true);
 * ```
 */
export class KpziIconButtonObject extends KpziComponentObject<KpziIconButton> {
  static readonly tag = KPZI_ICON_BUTTON_TAG;

  // ---- Finders ----

  /** Every `<kpzi-icon-button>` inside `root`, in document order. */
  static all(root: ParentNode, options: KpziFindOptions = {}): KpziIconButtonObject[] {
    return [...root.querySelectorAll<KpziIconButton>(KPZI_ICON_BUTTON_TAG)].map(
      (host) => new KpziIconButtonObject(host, options.user),
    );
  }

  /**
   * The one `<kpzi-icon-button>` in `root` whose accessible name matches `name` (exact string or
   * RegExp). Throws, listing the names found, when there is not exactly one.
   */
  static get(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziIconButtonObject {
    return pickOne(
      KpziIconButtonObject.all(root, options),
      (o) => o.accessibleName,
      name,
      `<${KPZI_ICON_BUTTON_TAG}>`,
    );
  }

  /** Like `get`, but waits for the element to appear. */
  static find(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziIconButtonObject> {
    return waitForObject(() => KpziIconButtonObject.get(root, name, options), options.timeout);
  }

  /** Wraps an existing host element. */
  static of(host: KpziIconButton, user?: KpziUser): KpziIconButtonObject {
    return new KpziIconButtonObject(host, user);
  }

  // ---- Queries ----

  /** The inner native `<button>`: what a pointer or keyboard user actually operates. */
  get button(): HTMLButtonElement | HTMLAnchorElement {
    const button = this.shadow.querySelector<HTMLButtonElement | HTMLAnchorElement>(
      '[part="button"]',
    );
    if (!button) throw new Error('<kpzi-icon-button> rendered no native control.');
    return button;
  }

  /** Accessible name: the inner button's `aria-label` (from `label`). Empty when unnamed. */
  get accessibleName(): string {
    return normaliseText(this.button.getAttribute('aria-label'));
  }

  get variant(): KpziIconButtonVariant {
    return this.host.variant;
  }

  get type(): KpziIconButtonType {
    return this.host.type;
  }

  /** The form owner, as for a native button. */
  get form(): HTMLFormElement | null {
    return this.host.form;
  }

  /** True when the inner button is a toggle (has `aria-pressed`). */
  get isToggle(): boolean {
    return this.button.hasAttribute('aria-pressed');
  }

  /** A toggle's state as exposed to assistive technology (`aria-pressed="true"`). */
  get isPressed(): boolean {
    return this.button.getAttribute('aria-pressed') === 'true';
  }

  /** The destination of a link; null for a button and for a disabled or loading link. */
  get href(): string | null {
    return this.button.getAttribute('href');
  }

  /** Disabled by its own `disabled` attribute or by a disabled ancestor `<fieldset>`. */
  get isDisabled(): boolean {
    return this.button instanceof HTMLButtonElement
      ? this.button.disabled
      : this.button.getAttribute('aria-disabled') === 'true' &&
          !this.button.hasAttribute('aria-busy');
  }

  get isFocusable(): boolean {
    return !this.isDisabled && this.button.tabIndex >= 0;
  }

  /** Focus is delegated to the inner button: `isFocused` and `isFocusVisible` check it. */
  protected override get focusTarget(): Element {
    return this.button;
  }

  /** Rendered width and height of the inner button: the pointer target. */
  get targetSize(): { width: number; height: number } {
    const { width, height } = this.button.getBoundingClientRect();
    return { width, height };
  }

  /** Computed icon colour: the inner button's `color`, which the icon takes as currentColor. */
  get iconColor(): string {
    return getComputedStyle(this.button).color;
  }

  /** Computed fill of the 40px container (the inner button's `::before`). */
  get containerColor(): string {
    return getComputedStyle(this.button, '::before').backgroundColor;
  }

  // ---- Actions ----

  /** Pointer click on the inner button, as a user does. */
  async click(): Promise<void> {
    await this.user.click(this.button);
  }

  /** Moves keyboard focus to the button. */
  focus(): Promise<void> {
    // user-event's Tab does not walk into shadow roots, so focus the host directly:
    // `delegatesFocus` forwards it to the inner button exactly as a Tab press would.
    this.host.focus();
    return Promise.resolve();
  }

  /** Focuses the button and presses Enter. */
  async pressEnter(): Promise<void> {
    await this.focus();
    await this.user.keyboard('{Enter}');
  }

  /** Focuses the button and presses Space (activates on key up, like a native button). */
  async pressSpace(): Promise<void> {
    await this.focus();
    await this.user.keyboard(' ');
  }
}
