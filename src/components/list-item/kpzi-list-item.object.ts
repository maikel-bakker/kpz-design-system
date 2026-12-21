import {
  KpziComponentObject,
  normaliseText,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_LIST_ITEM_TAG } from './index';
import type { KpziListItem } from './kpzi-list-item';

export class KpziListItemObject extends KpziComponentObject<KpziListItem> {
  static readonly tag = KPZI_LIST_ITEM_TAG;
  static all(root: ParentNode, options: KpziFindOptions = {}): KpziListItemObject[] {
    return [...root.querySelectorAll<KpziListItem>(KPZI_LIST_ITEM_TAG)].map(
      (host) => new KpziListItemObject(host, options.user),
    );
  }
  static get(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziListItemObject {
    return pickOne(
      KpziListItemObject.all(root, options),
      (o) => o.accessibleName,
      name,
      `<${KPZI_LIST_ITEM_TAG}>`,
    );
  }
  static find(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziListItemObject> {
    return waitForObject(() => KpziListItemObject.get(root, name, options), options.timeout);
  }
  static of(host: KpziListItem, user?: KpziUser): KpziListItemObject {
    return new KpziListItemObject(host, user);
  }
  get inner(): HTMLElement {
    const inner = this.shadow.querySelector<HTMLElement>('.kpzi-list-item');
    if (!inner) throw new Error('<kpzi-list-item> rendered no inner item.');
    return inner;
  }
  get action(): HTMLElement {
    const action = this.shadow.querySelector<HTMLElement>('.kpzi-list-item__action');
    if (!action) throw new Error('<kpzi-list-item> rendered no action.');
    return action;
  }
  get text(): string {
    return normaliseText(this.host.textContent);
  }
  get accessibleName(): string {
    return this.host.headline || this.text;
  }
  get actionTag(): string {
    return this.action.localName;
  }
  get isDisabled(): boolean {
    return this.host.disabled;
  }
  get isSelected(): boolean {
    return this.host.selected;
  }
  get textColor(): string {
    return getComputedStyle(this.inner).color;
  }
  protected override get focusTarget(): Element {
    return this.action;
  }
  async click(): Promise<void> {
    await this.user.click(this.action);
  }
  focus(): Promise<void> {
    this.action.focus();
    return Promise.resolve();
  }
}
