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
    const inner = this.shadow.querySelector<HTMLElement>('.kpzi-list');
    if (!inner) throw new Error('<kpzi-list> rendered no inner list.');
    return inner;
  }
  get text(): string {
    return normaliseText(this.host.textContent);
  }
  get accessibleName(): string {
    return this.host.label || this.text;
  }
  get role(): string | null {
    return this.host.getAttribute('role');
  }
  get itemCount(): number {
    return this.host.querySelectorAll('kpzi-list-item, li').length;
  }
  get textColor(): string {
    return getComputedStyle(this.inner).color;
  }
}
