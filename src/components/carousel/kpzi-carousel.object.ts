import {
  KpziComponentObject,
  normaliseText,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_CAROUSEL_TAG } from './index';
import type { KpziCarousel, KpziCarouselVariant } from './kpzi-carousel';

/**
 * Component object for `<kpzi-carousel>` (see `src/testing/kpzi-component-object.ts` and
 * `.agents/skills/interaction-testing/SKILL.md`). Queries and actions only; no assertions.
 */
export class KpziCarouselObject extends KpziComponentObject<KpziCarousel> {
  static readonly tag = KPZI_CAROUSEL_TAG;

  static all(root: ParentNode, options: KpziFindOptions = {}): KpziCarouselObject[] {
    return [...root.querySelectorAll<KpziCarousel>(KPZI_CAROUSEL_TAG)].map(
      (host) => new KpziCarouselObject(host, options.user),
    );
  }

  static get(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziCarouselObject {
    return pickOne(
      KpziCarouselObject.all(root, options),
      (carousel) => carousel.accessibleName,
      name,
      `<${KPZI_CAROUSEL_TAG}>`,
    );
  }

  static find(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziCarouselObject> {
    return waitForObject(() => KpziCarouselObject.get(root, name, options), options.timeout);
  }

  static of(host: KpziCarousel, user?: KpziUser): KpziCarouselObject {
    return new KpziCarouselObject(host, user);
  }

  get inner(): HTMLElement {
    const inner = this.shadow.querySelector<HTMLElement>('[part="carousel"]');
    if (!inner) throw new Error('<kpzi-carousel> rendered no inner section.');
    return inner;
  }

  get list(): HTMLUListElement {
    const list = this.shadow.querySelector<HTMLUListElement>('[part="list"]');
    if (!list) throw new Error('<kpzi-carousel> rendered no native list.');
    return list;
  }

  get previousButton(): HTMLButtonElement {
    const button = this.shadow.querySelector<HTMLButtonElement>('[part="previous-button"]');
    if (!button) throw new Error('<kpzi-carousel> rendered no previous button.');
    return button;
  }

  get nextButton(): HTMLButtonElement {
    const button = this.shadow.querySelector<HTMLButtonElement>('[part="next-button"]');
    if (!button) throw new Error('<kpzi-carousel> rendered no next button.');
    return button;
  }

  get text(): string {
    return normaliseText(this.host.textContent);
  }

  get accessibleName(): string {
    return normaliseText(this.host.getAttribute('aria-label'));
  }

  get variant(): KpziCarouselVariant {
    return this.host.variant;
  }

  get items(): HTMLLIElement[] {
    return [...this.host.children].filter(
      (child): child is HTMLLIElement => child.localName === 'li',
    );
  }

  item(index: number): HTMLLIElement {
    const item = this.items[index];
    if (!item) throw new Error(`<kpzi-carousel> has no item ${index}.`);
    return item;
  }

  link(index: number): HTMLAnchorElement {
    const link = this.item(index).querySelector<HTMLAnchorElement>('a');
    if (!link) throw new Error(`<kpzi-carousel> item ${index} has no link.`);
    return link;
  }

  get isPreviousDisabled(): boolean {
    return this.previousButton.disabled;
  }

  get isNextDisabled(): boolean {
    return this.nextButton.disabled;
  }

  get previousLabel(): string {
    return normaliseText(this.previousButton.getAttribute('aria-label'));
  }

  get nextLabel(): string {
    return normaliseText(this.nextButton.getAttribute('aria-label'));
  }

  get activeItemIndex(): number {
    const active = this.items.findIndex((item) =>
      item.classList.contains('kpzi-carousel__item--large'),
    );
    if (active >= 0) return active;

    const list = this.list.getBoundingClientRect();
    const styles = getComputedStyle(this.list);
    const padding = Number.parseFloat(styles.scrollPaddingInlineStart) || 0;
    const rtl = styles.direction === 'rtl';
    const inlineStart = rtl ? list.right - padding : list.left + padding;
    return this.items.reduce(
      (closest, item, index) => {
        const rect = item.getBoundingClientRect();
        const itemStart = rtl ? rect.right : rect.left;
        const distance = Math.abs(itemStart - inlineStart);
        return distance < closest.distance ? { index, distance } : closest;
      },
      { index: -1, distance: Number.POSITIVE_INFINITY },
    ).index;
  }

  get listScrollBehavior(): string {
    return getComputedStyle(this.list).scrollBehavior;
  }

  get controlColor(): string {
    return getComputedStyle(this.nextButton).color;
  }

  async clickPrevious(): Promise<void> {
    await this.user.click(this.previousButton);
  }

  async clickNext(): Promise<void> {
    await this.user.click(this.nextButton);
  }

  async clickList(): Promise<void> {
    await this.user.click(this.list);
  }

  async tab(): Promise<void> {
    await this.user.tab();
  }
}
