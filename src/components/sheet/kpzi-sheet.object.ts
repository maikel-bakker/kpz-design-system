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
  get inner(): HTMLDialogElement {
    const inner = this.shadow.querySelector<HTMLDialogElement>('.kpzi-sheet');
    if (!inner) throw new Error('Missing sheet');
    return inner;
  }
  get text(): string {
    return normaliseText(this.host.textContent);
  }
  get side(): KpziSheetSide {
    return this.host.side;
  }
  get isOpen(): boolean {
    return this.host.open;
  }
  get placement(): DOMRect {
    return this.inner.getBoundingClientRect();
  }
  async click(): Promise<void> {
    await this.user.click(this.inner);
  }
  async pressEscape(): Promise<void> {
    this.inner.focus();
    await this.user.keyboard('{Escape}');
  }
}
