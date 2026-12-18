import {
  KpzComponentObject,
  normaliseText,
  pickOne,
  waitForObject,
  type KpzFindOptions,
  type KpzUser,
} from '../../testing';
import { KPZ_BUTTON_TAG } from './index';
import type { KpzButton, KpzButtonSize, KpzButtonType, KpzButtonVariant } from './kpz-button';

/**
 * Component object for `<kpz-button>` (see `src/testing/kpz-component-object.ts`).
 *
 * Testing Library's role queries do not reach into shadow roots, and the host has no role of its
 * own, so `canvas.getByRole('button')` cannot find a `<kpz-button>`. Use this object instead:
 *
 * ```ts
 * play: async ({ canvasElement, userEvent }) => {
 *   const save = KpzButtonObject.get(canvasElement, 'Save profile', { user: userEvent });
 *   await save.click();
 *   await expect(save.isLoading).toBe(true);
 * }
 * ```
 */
export class KpzButtonObject extends KpzComponentObject<KpzButton> {
  static readonly tag = KPZ_BUTTON_TAG;

  // ---- Finders ----

  /** Every `<kpz-button>` inside `root` (a canvas, form or section), in document order. */
  static all(root: ParentNode, options: KpzFindOptions = {}): KpzButtonObject[] {
    return [...root.querySelectorAll<KpzButton>(KPZ_BUTTON_TAG)].map(
      (host) => new KpzButtonObject(host, options.user),
    );
  }

  /**
   * The one `<kpz-button>` in `root` whose accessible name matches `name` (exact string or
   * RegExp). Throws, listing the names found, when there is not exactly one.
   */
  static get(root: ParentNode, name: string | RegExp, options: KpzFindOptions = {}): KpzButtonObject {
    return pickOne(KpzButtonObject.all(root, options), (b) => b.accessibleName, name, `<${KPZ_BUTTON_TAG}>`);
  }

  /** Like `get`, but waits for the button to appear (async rendering). */
  static find(root: ParentNode, name: string | RegExp, options: KpzFindOptions = {}): Promise<KpzButtonObject> {
    return waitForObject(() => KpzButtonObject.get(root, name, options), options.timeout);
  }

  /** Wraps an existing host element. */
  static of(host: KpzButton, user?: KpzUser): KpzButtonObject {
    return new KpzButtonObject(host, user);
  }

  // ---- Queries ----

  /** The inner native `<button>`: what a pointer or keyboard user actually operates. */
  get button(): HTMLButtonElement {
    const button = this.shadow.querySelector<HTMLButtonElement>('button');
    if (!button) throw new Error('<kpz-button> rendered no inner <button>.');
    return button;
  }

  /** Visible label text (the default slot). */
  get text(): string {
    return normaliseText(this.host.textContent);
  }

  /** Accessible name: the `label` override when set, otherwise the visible text. */
  get accessibleName(): string {
    return normaliseText(this.button.getAttribute('aria-label')) || this.text;
  }

  get variant(): KpzButtonVariant {
    return this.host.variant;
  }

  get size(): KpzButtonSize {
    return this.host.size;
  }

  get type(): KpzButtonType {
    return this.host.type;
  }

  /** The form owner, as for a native button. */
  get form(): HTMLFormElement | null {
    return this.host.form;
  }

  /** Disabled by its own `disabled` attribute or by a disabled ancestor `<fieldset>`. */
  get isDisabled(): boolean {
    return this.button.disabled;
  }

  /** Busy: exposed to assistive technology as `aria-busy` and `aria-disabled`. */
  get isLoading(): boolean {
    return this.button.getAttribute('aria-busy') === 'true';
  }

  /** Loading buttons stay focusable (so focus is not lost); disabled buttons do not. */
  get isFocusable(): boolean {
    return !this.button.disabled && this.button.tabIndex >= 0;
  }

  /** True when the inner button shows the keyboard focus ring (`:focus-visible`). */
  get isFocusVisible(): boolean {
    return this.button.matches(':focus-visible');
  }

  /** Text of the polite live region: the `loading-label` while loading, otherwise empty. */
  get announcement(): string {
    return normaliseText(this.shadow.querySelector('[role="status"]')?.textContent);
  }

  // ---- Actions ----

  /** Pointer click on the inner button, as a user does. */
  async click(): Promise<void> {
    await this.user.click(this.button);
  }

  /** Moves keyboard focus to the button. */
  async focus(): Promise<void> {
    // user-event's Tab does not walk into shadow roots, so focus the host directly:
    // `delegatesFocus` forwards it to the inner button exactly as a Tab press would.
    this.host.focus();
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

  // ---- Waits ----

  /** Resolves once `isLoading` equals `loading`. */
  waitForLoading(loading: boolean, timeout = 1000): Promise<void> {
    return waitForObject(() => {
      if (this.isLoading !== loading) throw new Error(`Expected loading=${loading}, got ${this.isLoading}.`);
    }, timeout);
  }
}
