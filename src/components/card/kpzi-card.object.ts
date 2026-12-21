import {
  KpziComponentObject,
  normaliseText,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_CARD_TAG } from './index';
import type { KpziCard, KpziCardVariant } from './kpzi-card';

/** Component Object Model for the Card Web Component. */
export class KpziCardObject extends KpziComponentObject<KpziCard> {
  static readonly tag = KPZI_CARD_TAG;

  static all(root: ParentNode, options: KpziFindOptions = {}): KpziCardObject[] {
    return [...root.querySelectorAll<KpziCard>(KPZI_CARD_TAG)].map(
      (host) => new KpziCardObject(host, options.user),
    );
  }

  static get(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziCardObject {
    return pickOne(
      KpziCardObject.all(root, options),
      (card) => card.accessibleName,
      name,
      '<kpzi-card>',
    );
  }

  static find(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziCardObject> {
    return waitForObject(() => KpziCardObject.get(root, name, options), options.timeout);
  }

  static of(host: KpziCard, user?: KpziUser): KpziCardObject {
    return new KpziCardObject(host, user);
  }

  get inner(): HTMLElement {
    const inner = this.host.shadowRoot?.querySelector<HTMLElement>('.kpzi-card');
    if (!inner) throw new Error('<kpzi-card> rendered no inner card.');
    return inner;
  }

  get link(): HTMLAnchorElement {
    const link = this.host.shadowRoot?.querySelector<HTMLAnchorElement>('.kpzi-card__link');
    if (!link) throw new Error('<kpzi-card> rendered no primary link.');
    return link;
  }

  get accessibleName(): string {
    return normaliseText(this.host.querySelector('[slot="headline"]')?.textContent);
  }

  get text(): string {
    return normaliseText(this.host.textContent);
  }
  get variant(): KpziCardVariant {
    return this.host.variant;
  }
  get isDisabled(): boolean {
    return this.host.disabled;
  }
  get hasHref(): boolean {
    return this.link.hasAttribute('href');
  }
  get textColor(): string {
    return getComputedStyle(this.inner).color;
  }
  get elevation(): string {
    return getComputedStyle(this.inner).boxShadow;
  }
  get focusRing(): string {
    return getComputedStyle(this.inner).outlineStyle;
  }

  /**
   * What a pointer would hit at the centre of a region, by hit testing rather than dispatching to
   * it: `'link'` when the stretched primary link covers it, `'region'` when the region itself (or
   * something in it) receives the pointer.
   */
  targetAt(region: 'media' | 'subhead' | 'body' | 'actions'): 'link' | 'region' | 'other' {
    const box = this.host.shadowRoot?.querySelector(`.kpzi-card__${region}`);
    if (!box) throw new Error(`<kpzi-card> rendered no ${region} region.`);
    const rect = box.getBoundingClientRect();
    const hit = this.host.shadowRoot?.elementFromPoint(
      rect.left + rect.width / 2,
      rect.top + rect.height / 2,
    );
    if (hit?.closest('.kpzi-card__link')) return 'link';
    if (hit && (box.contains(hit) || this.host.contains(hit))) return 'region';
    return 'other';
  }

  async click(): Promise<void> {
    await this.user.click(this.inner);
  }
  focusLink(): Promise<void> {
    this.link.focus();
    return Promise.resolve();
  }
  async pressEnter(): Promise<void> {
    await this.focusLink();
    await this.user.keyboard('{Enter}');
  }
}
