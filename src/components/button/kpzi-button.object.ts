import {
  KpziComponentObject,
  normaliseText,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_BUTTON_TAG } from './index';
import { BUTTON_VARIANTS } from './kpzi-button.css';
import type { KpziButton, KpziButtonSize, KpziButtonType, KpziButtonVariant } from './kpzi-button';

/**
 * Component object for `<kpzi-button>` (see `src/testing/kpzi-component-object.ts`).
 *
 * Testing Library's role queries do not reach into shadow roots, and the host has no role of its
 * own, so `canvas.getByRole('button')` cannot find a `<kpzi-button>`. Use this object instead:
 *
 * ```ts
 * play: async ({ canvasElement, userEvent }) => {
 *   const save = KpziButtonObject.get(canvasElement, 'Save profile', { user: userEvent });
 *   await save.click();
 *   await expect(save.isLoading).toBe(true);
 * }
 * ```
 */
export class KpziButtonObject extends KpziComponentObject<KpziButton> {
  static readonly tag = KPZI_BUTTON_TAG;

  // ---- Finders ----

  /** Every `<kpzi-button>` inside `root` (a canvas, form or section), in document order. */
  static all(root: ParentNode, options: KpziFindOptions = {}): KpziButtonObject[] {
    return [...root.querySelectorAll<KpziButton>(KPZI_BUTTON_TAG)].map(
      (host) => new KpziButtonObject(host, options.user),
    );
  }

  /**
   * The one `<kpzi-button>` in `root` whose accessible name matches `name` (exact string or
   * RegExp). Throws, listing the names found, when there is not exactly one.
   */
  static get(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziButtonObject {
    return pickOne(
      KpziButtonObject.all(root, options),
      (b) => b.accessibleName,
      name,
      `<${KPZI_BUTTON_TAG}>`,
    );
  }

  /** Like `get`, but waits for the button to appear (async rendering). */
  static find(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziButtonObject> {
    return waitForObject(() => KpziButtonObject.get(root, name, options), options.timeout);
  }

  /** Wraps an existing host element. */
  static of(host: KpziButton, user?: KpziUser): KpziButtonObject {
    return new KpziButtonObject(host, user);
  }

  // ---- Queries ----

  /** The inner native `<button>`: what a pointer or keyboard user actually operates. */
  get button(): HTMLButtonElement | HTMLAnchorElement {
    const button = this.shadow.querySelector<HTMLButtonElement | HTMLAnchorElement>(
      '[part="button"]',
    );
    if (!button) throw new Error('<kpzi-button> rendered no native control.');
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

  get variant(): KpziButtonVariant {
    return this.host.variant;
  }

  /**
   * The variant the inner button is styled as: its `.kpzi-button--<variant>` modifier class from
   * the HTML/CSS layer. Differs from `variant` only if the rendering is out of step.
   */
  get renderedVariant(): KpziButtonVariant | undefined {
    const variants: readonly string[] = BUTTON_VARIANTS;
    return [...this.button.classList]
      .map((name) => name.replace(/^kpzi-button--/, ''))
      .find((name): name is KpziButtonVariant => variants.includes(name));
  }

  get size(): KpziButtonSize {
    return this.host.size;
  }

  get type(): KpziButtonType {
    return this.host.type;
  }

  /** The form owner, as for a native button. */
  get form(): HTMLFormElement | null {
    return this.host.form;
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

  /** Busy: exposed to assistive technology as `aria-busy` and `aria-disabled`. */
  get isLoading(): boolean {
    return this.button.getAttribute('aria-busy') === 'true';
  }

  /** Loading buttons stay focusable (so focus is not lost); disabled buttons do not. */
  get isFocusable(): boolean {
    return !this.isDisabled && this.button.tabIndex >= 0;
  }

  /** Focus is delegated to the inner button: `isFocused` and `isFocusVisible` check it. */
  protected override get focusTarget(): Element {
    return this.button;
  }

  /** Computed fill of the inner button (`background-color`): the variant's key visual. */
  get containerColor(): string {
    return getComputedStyle(this.button).backgroundColor;
  }

  /** The computed `display` of the label: text flows in it, so it must not lay out its children. */
  get labelDisplay(): string {
    return getComputedStyle(this.shadow.querySelector('[part="label"]')!).display;
  }

  /** The loading indicator inside the inner button (decorative, `aria-hidden`). */
  get spinner(): HTMLElement {
    const spinner = this.button.querySelector<HTMLElement>('.kpzi-button__spinner');
    if (!spinner) throw new Error('<kpzi-button> rendered no spinner.');
    return spinner;
  }

  /** True when the spinner is drawn: displayed and with a non-zero box. */
  get isSpinnerShown(): boolean {
    const box = this.spinner.getBoundingClientRect();
    return getComputedStyle(this.spinner).display !== 'none' && box.width > 0 && box.height > 0;
  }

  /** True when the spinner is hidden from assistive technology. */
  get isSpinnerHidden(): boolean {
    return this.spinner.getAttribute('aria-hidden') === 'true';
  }

  /** The computed text colour of the inner button (the variant's text colour). */
  get textColor(): string {
    return getComputedStyle(this.button).color;
  }

  /** The computed colour of the spinner, which its arc is drawn in (`currentColor`). */
  get spinnerColor(): string {
    return getComputedStyle(this.spinner).color;
  }

  /** The computed `background-image` of the spinner: the conic-gradient arc. */
  get spinnerDrawing(): string {
    return getComputedStyle(this.spinner).backgroundImage;
  }

  /**
   * The colour of the spinner's arc: the first colour stop of its conic gradient, as the browser
   * computes it. Engines serialise `currentColor` either as the keyword (`currentcolor`) or as the
   * resolved colour, so compare with both.
   */
  get spinnerArcColor(): string {
    const drawing = this.spinnerDrawing;
    const open = drawing.indexOf('(');
    const args: string[] = [];
    let depth = 0;
    let current = '';
    for (const char of drawing.slice(open + 1, drawing.lastIndexOf(')'))) {
      if (char === '(') depth += 1;
      if (char === ')') depth -= 1;
      if (char === ',' && depth === 0) {
        args.push(current.trim());
        current = '';
      } else current += char;
    }
    args.push(current.trim());
    const firstStop = args.find((arg) => !/^(from|at|in)\b/.test(arg)) ?? '';
    return firstStop.replace(/(\s+-?[\d.]+(deg|turn|rad|grad|%))+$/, '');
  }

  /** The rendered (layout) width and height of the spinner, in CSS pixels. */
  get renderedSpinnerSize(): { width: number; height: number } {
    // Layout size, not getBoundingClientRect(): the rotating spinner's bounding box grows mid-turn.
    return { width: this.spinner.offsetWidth, height: this.spinner.offsetHeight };
  }

  /**
   * The declarations the adopted stylesheet applies to the loading spinner under
   * `prefers-reduced-motion: reduce` (`animation-name`, `background`), or `undefined` when there is no
   * such rule. Reduced motion cannot be emulated from a play function, so tests read the rule.
   */
  get reducedMotionSpinnerStyle(): { animationName: string; background: string } | undefined {
    for (const sheet of this.shadow.adoptedStyleSheets) {
      for (const rule of sheet.cssRules) {
        if (!(rule instanceof CSSMediaRule)) continue;
        if (!rule.conditionText.includes('prefers-reduced-motion: reduce')) continue;
        for (const inner of rule.cssRules) {
          if (
            inner instanceof CSSStyleRule &&
            inner.selectorText.endsWith('.kpzi-button__spinner')
          ) {
            return {
              animationName: inner.style.getPropertyValue('animation-name'),
              background: inner.style.getPropertyValue('background'),
            };
          }
        }
      }
    }
    return undefined;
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
  focus(): Promise<void> {
    // user-event's Tab does not walk into shadow roots, so focus the host directly:
    // `delegatesFocus` forwards it to the inner button exactly as a Tab press would.
    // Synchronous, but async like every other action so tests always `await` actions.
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

  // ---- Waits ----

  /** Resolves once `isLoading` equals `loading`. */
  waitForLoading(loading: boolean, timeout = 1000): Promise<void> {
    return waitForObject(() => {
      if (this.isLoading !== loading)
        throw new Error(`Expected loading=${loading}, got ${this.isLoading}.`);
    }, timeout);
  }
}
