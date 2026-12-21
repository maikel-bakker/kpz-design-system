import {
  KpziComponentObject,
  normaliseText,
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
      (o) => o.accessibleName,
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
    return normaliseText(this.host.textContent);
  }

  get inner(): HTMLElement {
    const inner = this.shadow.querySelector<HTMLElement>('nav');
    if (!inner) throw new Error('<kpzi-navigation> rendered no <nav>.');
    return inner;
  }

  /** The landmark's name. */
  get accessibleName(): string {
    return this.inner.getAttribute('aria-label') ?? '';
  }

  get layout(): KpziNavigationLayout {
    return this.host.layout;
  }

  get items(): KpziNavigationItem[] {
    return [...this.host.querySelectorAll<KpziNavigationItem>(':scope > kpzi-navigation-item')];
  }

  /** The destination link of the item labelled `label`. */
  link(label: string): HTMLAnchorElement {
    const item = this.items.find((i) => i.label === label);
    const link = item?.shadowRoot?.querySelector<HTMLAnchorElement>('a');
    if (!link) throw new Error(`<kpzi-navigation> has no destination "${label}".`);
    return link;
  }

  /** Labels of the destinations whose link has `aria-current="page"`. */
  get currentLabels(): string[] {
    return this.items
      .filter((i) => this.link(i.label).getAttribute('aria-current') === 'page')
      .map((i) => i.label);
  }

  /** The icon name the destination shows (its filled variant when active). */
  iconOf(label: string): string | null {
    return this.link(label).querySelector('kpzi-icon')?.getAttribute('name') ?? null;
  }

  /** The destination link's accessible name: its label plus the badge's meaning. */
  nameOf(label: string): string {
    // The link's text without aria-hidden parts (the visible badge): what its name is built from.
    const visit = (node: Node): string => {
      if (node instanceof Element && node.getAttribute('aria-hidden') === 'true') return '';
      if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? '';
      return [...node.childNodes].map(visit).join('');
    };
    return normaliseText(visit(this.link(label)));
  }

  /** Whether `label`'s badge is shown, and as what: `'count'`, `'dot'` or `null`. */
  badgeOf(label: string): 'count' | 'dot' | null {
    const badge = this.link(label).querySelector<HTMLElement>('.kpzi-badge');
    if (!badge || badge.hidden) return null;
    return badge.classList.contains('kpzi-badge--dot') ? 'dot' : 'count';
  }

  /** Whether the destinations are laid out as a `'bar'` (in a row) or a `'rail'` (in a column). */
  get renderedLayout(): 'bar' | 'rail' {
    const [a, b] = this.items.map((i) => this.link(i.label).getBoundingClientRect());
    if (!a || !b) throw new Error('<kpzi-navigation> needs two destinations to tell.');
    return Math.abs(a.top - b.top) < 1 ? 'bar' : 'rail';
  }

  /** The destinations' inline-start edge relative to the host's, in the host's direction, in px. */
  get destinationsInlineStartOffset(): number {
    const host = this.host.getBoundingClientRect();
    const first = this.link(this.items[0].label).getBoundingClientRect();
    return getComputedStyle(this.host).direction === 'rtl'
      ? host.right - first.right
      : first.left - host.left;
  }

  get textColor(): string {
    return getComputedStyle(this.inner).color;
  }

  /** Whether keyboard focus is on `label`'s link. */
  isLinkFocused(label: string): boolean {
    return this.link(label).matches(':focus');
  }

  async click(label: string): Promise<void> {
    await this.user.click(this.link(label));
  }

  focus(label: string): Promise<void> {
    this.link(label).focus();
    return Promise.resolve();
  }

  async press(key: string): Promise<void> {
    await this.user.keyboard(key);
  }
}
