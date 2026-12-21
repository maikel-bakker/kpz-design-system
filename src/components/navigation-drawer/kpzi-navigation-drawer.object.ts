import {
  KpziComponentObject,
  normaliseText,
  pickOne,
  tokenColor,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_NAVIGATION_DRAWER_TAG } from './index';
import type { KpziNavigationDrawer, KpziNavigationDrawerMode } from './kpzi-navigation-drawer';

export class KpziNavigationDrawerObject extends KpziComponentObject<KpziNavigationDrawer> {
  static readonly tag = KPZI_NAVIGATION_DRAWER_TAG;

  static all(root: ParentNode, options: KpziFindOptions = {}): KpziNavigationDrawerObject[] {
    return [...root.querySelectorAll<KpziNavigationDrawer>(KPZI_NAVIGATION_DRAWER_TAG)].map(
      (host) => new KpziNavigationDrawerObject(host, options.user),
    );
  }

  static get(root: ParentNode, text: string | RegExp, options: KpziFindOptions = {}) {
    return pickOne(
      KpziNavigationDrawerObject.all(root, options),
      (object) => object.text,
      text,
      `<${KPZI_NAVIGATION_DRAWER_TAG}>`,
    );
  }

  static find(root: ParentNode, text: string | RegExp, options: KpziFindOptions = {}) {
    return waitForObject(
      () => KpziNavigationDrawerObject.get(root, text, options),
      options.timeout,
    );
  }

  static of(host: KpziNavigationDrawer, user?: KpziUser): KpziNavigationDrawerObject {
    return new KpziNavigationDrawerObject(host, user);
  }

  get inner(): HTMLElement {
    const inner = this.shadow.querySelector<HTMLElement>('.kpzi-navigation-drawer');
    if (!inner) throw new Error('<kpzi-navigation-drawer> rendered no inner navigation.');
    return inner;
  }

  get text(): string {
    return normaliseText(this.host.textContent);
  }

  get mode(): KpziNavigationDrawerMode {
    return this.host.mode;
  }

  get accessibleName(): string {
    return this.inner.getAttribute('aria-label') ?? '';
  }

  get backgroundColor(): string {
    return getComputedStyle(this.inner).backgroundColor;
  }

  get expectedBackgroundColor(): string {
    return tokenColor(this.host, '--kpzi-navigation-drawer-background');
  }

  get bounds(): DOMRect {
    return this.inner.getBoundingClientRect();
  }
}
