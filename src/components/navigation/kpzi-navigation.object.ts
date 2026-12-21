import {
  KpziComponentObject,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_NAVIGATION_TAG } from './index';
import type { KpziNavigation, KpziNavigationLayout } from './kpzi-navigation';
import type { KpziNavigationItem } from './kpzi-navigation-item';

export class KpziNavigationObject extends KpziComponentObject<KpziNavigation> {
  static readonly tag = KPZI_NAVIGATION_TAG;
  static all(root: ParentNode, options: KpziFindOptions = {}): KpziNavigationObject[] {
    return [...root.querySelectorAll<KpziNavigation>(KPZI_NAVIGATION_TAG)].map(
      (host) => new KpziNavigationObject(host, options.user),
    );
  }
  static get(
    root: ParentNode,
    text: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziNavigationObject {
    return pickOne(
      KpziNavigationObject.all(root, options),
      (o) => o.text,
      text,
      `<${KPZI_NAVIGATION_TAG}>`,
    );
  }
  static find(
    root: ParentNode,
    text: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziNavigationObject> {
    return waitForObject(() => KpziNavigationObject.get(root, text, options), options.timeout);
  }
  static of(host: KpziNavigation, user?: KpziUser): KpziNavigationObject {
    return new KpziNavigationObject(host, user);
  }

  get text(): string {
    return this.items.map((item) => item.label).join(' ');
  }
  get inner(): HTMLElement {
    return this.host.shadowRoot!.querySelector('.kpzi-navigation')!;
  }
  get layout(): KpziNavigationLayout {
    return this.host.layout;
  }
  get activeItem(): KpziNavigationItem | undefined {
    return this.items.find((item) => item.active);
  }
  get items(): KpziNavigationItem[] {
    return [...this.host.children].filter(
      (child) => child.localName === 'kpzi-navigation-item',
    ) as KpziNavigationItem[];
  }
  get itemLinks(): HTMLAnchorElement[] {
    return this.items.map((item) => item.shadowRoot!.querySelector('a')!);
  }
  get textColor(): string {
    return getComputedStyle(this.inner).color;
  }
  async click(label: string): Promise<void> {
    const item = this.items.find((candidate) => candidate.label === label);
    if (!item) throw new Error(`No navigation item named ${label}`);
    await this.user.click(item.shadowRoot!.querySelector('a')!);
  }
  focusItem(label: string): void {
    const item = this.items.find((candidate) => candidate.label === label);
    if (!item) throw new Error(`No navigation item named ${label}`);
    item.focusLink();
  }
}
