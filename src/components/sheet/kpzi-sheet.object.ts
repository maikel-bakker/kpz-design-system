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

  /** The handle: a button in a modal bottom sheet, otherwise decorative. */
  get handle(): HTMLElement {
    const handle = this.shadow.querySelector<HTMLElement>('.kpzi-sheet__handle');
    if (!handle) throw new Error('<kpzi-sheet> rendered no handle.');
    return handle;
  }

  /** Whether the handle can be operated, rather than being decoration hidden from everyone. */
  get hasHandleButton(): boolean {
    return this.handle.localName === 'button' && !this.handle.hasAttribute('aria-hidden');
  }

  /** The handle button's accessible name. */
  get handleName(): string {
    return this.handle.getAttribute('aria-label') ?? '';
  }

  /** The rendered target size of the handle. */
  get handleSize(): { width: number; height: number } {
    const { width, height } = this.handle.getBoundingClientRect();
    return { width, height };
  }

  /** Whether the open sheet has finished sliding in: it rests on the bottom of the viewport. */
  get isSettled(): boolean {
    return Math.abs(this.placement.bottom - document.documentElement.clientHeight) < 0.1;
  }

  /** How much of the viewport's height the sheet covers, from 0 to 1. */
  get coverage(): number {
    const { clientHeight } = document.documentElement;
    return (clientHeight - this.placement.top) / clientHeight;
  }

  /** Whether the handle, as a toggle button, is pressed (full height); null when it is not one. */
  get isHandlePressed(): boolean | null {
    const pressed = this.handle.getAttribute('aria-pressed');
    return pressed === null ? null : pressed === 'true';
  }

  /** The bottom edge of the scrolling content area, in the viewport. */
  get contentBottom(): number {
    return this.shadow.querySelector('.kpzi-sheet__content')!.getBoundingClientRect().bottom;
  }

  // ---- Actions ----

  /** Focuses the handle and presses a key on it. */
  async pressHandleKey(key: string): Promise<void> {
    this.handle.focus();
    await this.user.keyboard(key);
  }

  /** Clicks the handle. */
  async clickHandle(): Promise<void> {
    await this.user.click(this.handle);
  }

  /** Presses on the handle, or by touch on the headline, and moves `distance` px down. */
  async startDrag(distance: number, from: 'handle' | 'headline' = 'handle'): Promise<void> {
    const target =
      from === 'handle'
        ? this.handle
        : this.shadow.querySelector<HTMLElement>('.kpzi-sheet__headline')!;
    const pointer = from === 'handle' ? 'MouseLeft' : 'TouchA';
    const box = target.getBoundingClientRect();
    const at = (y: number) => ({ clientX: box.left + box.width / 2, clientY: box.top + y });
    await this.user.pointer([
      { keys: `[${pointer}>]`, target, coords: at(2) },
      {
        ...(from === 'handle' ? {} : { pointerName: pointer }),
        target,
        coords: at(2 + distance),
      },
    ]);
  }

  /** Flicks the sheet by its handle: presses, moves `distance` px and lets go at once. */
  async flick(distance: number): Promise<void> {
    const target = this.handle;
    const box = target.getBoundingClientRect();
    const at = (y: number) => ({ clientX: box.left + box.width / 2, clientY: box.top + y });
    await this.user.pointer([
      { keys: '[MouseLeft>]', target, coords: at(2) },
      { target, coords: at(2 + distance) },
      { keys: '[/MouseLeft]', target, coords: at(2 + distance) },
    ]);
  }

  /** Lets go of a drag where it is. */
  async endDrag(from: 'handle' | 'headline' = 'handle'): Promise<void> {
    await this.user.pointer({ keys: from === 'handle' ? '[/MouseLeft]' : '[/TouchA]' });
  }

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
