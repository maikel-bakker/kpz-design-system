import {
  KpziComponentObject,
  normaliseText,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_SNACKBAR_TAG } from './index';
import type { KpziSnackbar, KpziSnackbarVariant } from './kpzi-snackbar';

/**
 * Component object for `<kpzi-snackbar>` (see `src/testing/kpzi-component-object.ts` and
 * `.agents/skills/interaction-testing/SKILL.md`). Queries and actions only; no assertions.
 *
 * Snackbar objects are found by their visible message, whether it comes from the default slot or
 * the `message` property.
 */
export class KpziSnackbarObject extends KpziComponentObject<KpziSnackbar> {
  static readonly tag = KPZI_SNACKBAR_TAG;

  // ---- Finders ----

  /** Every `<kpzi-snackbar>` inside `root`, in document order. */
  static all(root: ParentNode, options: KpziFindOptions = {}): KpziSnackbarObject[] {
    return [...root.querySelectorAll<KpziSnackbar>(KPZI_SNACKBAR_TAG)].map(
      (host) => new KpziSnackbarObject(host, options.user),
    );
  }

  /** The one `<kpzi-snackbar>` in `root` whose text matches `text`. Throws when there is not exactly one. */
  static get(
    root: ParentNode,
    text: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziSnackbarObject {
    return pickOne(
      KpziSnackbarObject.all(root, options),
      (o) => o.text,
      text,
      `<${KPZI_SNACKBAR_TAG}>`,
    );
  }

  /** Like `get`, but waits for the element to appear. */
  static find(
    root: ParentNode,
    text: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziSnackbarObject> {
    return waitForObject(() => KpziSnackbarObject.get(root, text, options), options.timeout);
  }

  /** Wraps an existing host element. */
  static of(host: KpziSnackbar, user?: KpziUser): KpziSnackbarObject {
    return new KpziSnackbarObject(host, user);
  }

  // ---- Queries ----

  /** The inner popover/status container. */
  get inner(): HTMLElement {
    const inner = this.shadow.querySelector<HTMLElement>('.kpzi-snackbar');
    if (!inner) throw new Error('<kpzi-snackbar> rendered no inner element.');
    return inner;
  }

  /** Visible text (the `message` property or the default slot). */
  get text(): string {
    return normaliseText(this.host.message || this.host.textContent);
  }

  get variant(): KpziSnackbarVariant {
    return this.host.variant;
  }

  get isOpen(): boolean {
    return this.host.open;
  }

  /** Whether the bar is drawn, whatever its attributes say. */
  get isVisible(): boolean {
    return this.inner.checkVisibility();
  }

  /** Whether the action button is drawn. */
  get isActionVisible(): boolean {
    return this.action.checkVisibility();
  }

  /** Whether the close button is drawn. */
  get isCloseVisible(): boolean {
    return this.close.checkVisibility();
  }

  get action(): HTMLButtonElement {
    const action = this.shadow.querySelector<HTMLButtonElement>('.kpzi-snackbar__action');
    if (!action) throw new Error('<kpzi-snackbar> rendered no action button.');
    return action;
  }

  get close(): HTMLButtonElement {
    const close = this.shadow.querySelector<HTMLButtonElement>('.kpzi-snackbar__close');
    if (!close) throw new Error('<kpzi-snackbar> rendered no close button.');
    return close;
  }

  // ---- Actions ----
  async clickAction(): Promise<void> {
    await this.user.click(this.action);
  }

  async clickClose(): Promise<void> {
    await this.user.click(this.close);
  }

  async pressEscape(): Promise<void> {
    await this.user.keyboard('{Escape}');
  }
}
