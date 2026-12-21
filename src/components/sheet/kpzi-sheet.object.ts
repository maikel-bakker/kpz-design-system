import {
  KpziComponentObject,
  normaliseText,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_SHEET_TAG } from './index';
import type { KpziSheet, KpziSheetSide } from './kpzi-sheet';

export class KpziSheetObject extends KpziComponentObject<KpziSheet> {
  static readonly tag = KPZI_SHEET_TAG;
  static all(root: ParentNode, options: KpziFindOptions = {}): KpziSheetObject[] {
    return [...root.querySelectorAll<KpziSheet>(KPZI_SHEET_TAG)].map(
      (host) => new KpziSheetObject(host, options.user),
    );
  }
  static get(
    root: ParentNode,
    text: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziSheetObject {
    return pickOne(KpziSheetObject.all(root, options), (o) => o.text, text, `<${KPZI_SHEET_TAG}>`);
  }
  static find(
    root: ParentNode,
    text: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziSheetObject> {
    return waitForObject(() => KpziSheetObject.get(root, text, options), options.timeout);
  }
  static of(host: KpziSheet, user?: KpziUser): KpziSheetObject {
    return new KpziSheetObject(host, user);
  }
  /** The rendered sheet: the `<dialog>` (modal) or the `<aside>` (standard). */
  get inner(): HTMLElement {
    const inner = this.shadow.querySelector<HTMLElement>('.kpzi-sheet');
    if (!inner) throw new Error('<kpzi-sheet> rendered no sheet.');
    return inner;
  }

  /** The text content of the sheet (its light DOM). */
  get text(): string {
    return normaliseText(this.host.textContent);
  }

  get side(): KpziSheetSide {
    return this.host.side;
  }

  /** Whether the host reports the sheet as open. */
  get isOpen(): boolean {
    return this.host.open;
  }

  /** Whether the sheet is showing on screen. */
  get isShowing(): boolean {
    return this.inner.checkVisibility();
  }

  /** Whether the sheet is a modal dialog in the top layer (the page behind it is inert). */
  get isModal(): boolean {
    return this.inner.matches(':modal');
  }

  /** The element that renders the sheet: `dialog` (modal) or `aside` (standard). */
  get element(): string {
    return this.inner.localName;
  }

  /** The rendered box of the sheet. */
  get placement(): DOMRect {
    return this.inner.getBoundingClientRect();
  }

  /** The accessible name source: the headline text, or `aria-label`. */
  get accessibleName(): string {
    const labelledBy = this.inner.getAttribute('aria-labelledby');
    if (labelledBy) return normaliseText(this.shadow.getElementById(labelledBy)?.textContent);
    return this.inner.getAttribute('aria-label') ?? '';
  }

  // ---- Actions ----

  /** Presses Escape where focus is. */
  async pressEscape(): Promise<void> {
    await this.user.keyboard('{Escape}');
  }

  /** Clicks the scrim: presses and releases outside the sheet's box. */
  async clickScrim(): Promise<void> {
    const box = this.placement;
    const view = this.host.ownerDocument.documentElement;
    const coords =
      box.top > 8
        ? { x: box.left + box.width / 2, y: box.top / 2 }
        : {
            x: box.left > 8 ? box.left / 2 : box.right + (view.clientWidth - box.right) / 2,
            y: box.top + box.height / 2,
          };
    await this.user.pointer([
      { keys: '[MouseLeft>]', target: this.inner, coords },
      { keys: '[/MouseLeft]', target: this.inner, coords },
    ]);
  }
}
