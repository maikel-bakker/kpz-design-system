import {
  KpziComponentObject,
  normaliseText,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_LIST_TAG } from './index';
import type { KpziList } from './kpzi-list';

export class KpziListObject extends KpziComponentObject<KpziList> {
  static readonly tag = KPZI_LIST_TAG;
  static all(root: ParentNode, options: KpziFindOptions = {}): KpziListObject[] {
    return [...root.querySelectorAll<KpziList>(KPZI_LIST_TAG)].map(
      (host) => new KpziListObject(host, options.user),
    );
  }
  static get(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziListObject {
    return pickOne(
      KpziListObject.all(root, options),
      (o) => o.accessibleName,
      name,
      `<${KPZI_LIST_TAG}>`,
    );
  }
  static find(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziListObject> {
    return waitForObject(() => KpziListObject.get(root, name, options), options.timeout);
  }
  static of(host: KpziList, user?: KpziUser): KpziListObject {
    return new KpziListObject(host, user);
  }
  get inner(): HTMLElement {
    const inner = this.shadow.querySelector<HTMLElement>('[part="list"]');
    if (!inner) throw new Error('<kpzi-list> rendered no inner list.');
    return inner;
  }
  get text(): string {
    return normaliseText(this.host.textContent);
  }
  /** The list's name: `label`, else the visible `subheader`. */
  get accessibleName(): string {
    return this.host.label || this.host.subheader;
  }

  /** The number of rows. */
  get itemCount(): number {
    return this.host.querySelectorAll(':scope > kpzi-list-item').length;
  }

  /** The visible subheader text, or '' when hidden. */
  get subheader(): string {
    const subheader = this.shadow.querySelector<HTMLElement>('[part="subheader"]');
    return subheader && !subheader.hidden ? normaliseText(subheader.textContent) : '';
  }

  /** The divider above the row at `index` (a `border-block-start` style), or `none`. */
  dividerAbove(index: number): string {
    const row = this.host.querySelectorAll(':scope > kpzi-list-item')[index];
    if (!row) throw new Error(`<kpzi-list> has no row ${index}.`);
    return getComputedStyle(row).borderBlockStartStyle;
  }

  /** The rendered height of the row at `index`, in CSS px. */
  rowHeight(index: number): number {
    const row = this.host.querySelectorAll(':scope > kpzi-list-item')[index];
    if (!row) throw new Error(`<kpzi-list> has no row ${index}.`);
    return row.getBoundingClientRect().height;
  }

  get textColor(): string {
    return getComputedStyle(this.inner).color;
  }
}
