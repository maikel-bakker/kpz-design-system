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
import type { KpziNavigationItem } from '../navigation/kpzi-navigation-item';
import type { KpziNavigationDrawer } from './kpzi-navigation-drawer';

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
      // By its accessible name (`label`): the text is every destination run together.
      (object) => object.accessibleName,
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

  get value(): string {
    return this.host.value;
  }

  get mode(): string {
    return this.host.mode;
  }

  get isOpen(): boolean {
    return this.host.open;
  }

  get isModal(): boolean {
    return this.inner.matches(':modal');
  }

  get element(): string {
    return this.inner.localName;
  }

  get items(): KpziNavigationItem[] {
    return [...this.host.querySelectorAll<KpziNavigationItem>(':scope > kpzi-navigation-item')];
  }

  /** The destination link of the item labelled `label`. */
  link(label: string): HTMLAnchorElement {
    const item = this.items.find((i) => i.label === label);
    const link = item?.shadowRoot?.querySelector<HTMLAnchorElement>('a');
    if (!link) throw new Error(`<kpzi-navigation-drawer> has no destination "${label}".`);
    return link;
  }

  /** Labels of the destinations whose link has `aria-current="page"`. */
  get currentLabels(): string[] {
    return this.items
      .filter((i) => this.link(i.label).getAttribute('aria-current') === 'page')
      .map((i) => i.label);
  }

  /** The icon name the destination shows (its filled variant when current). */
  iconOf(label: string): string | null {
    return this.link(label).querySelector('kpzi-icon')?.getAttribute('name') ?? null;
  }

  /** Whether keyboard focus is on `label`'s link. */
  isLinkFocused(label: string): boolean {
    return this.link(label).matches(':focus');
  }

  /** The heading slotted at the top, as the accessibility tree sees it: its level, or 0. */
  get headingLevel(): number {
    const heading = this.host.querySelector(':scope > [slot="heading"]');
    const match = heading?.localName.match(/^h([1-6])$/);
    return match ? Number(match[1]) : 0;
  }

  /** The destinations' inline-start edge relative to the drawer's, in its direction, in px. */
  get destinationsInlineStartOffset(): number {
    const drawer = this.inner.getBoundingClientRect();
    const first = this.link(this.items[0].label).getBoundingClientRect();
    return getComputedStyle(this.host).direction === 'rtl'
      ? drawer.right - first.right
      : first.left - drawer.left;
  }

  get dividerColor(): string {
    const hr = this.host.querySelector(':scope > hr');
    if (!hr) throw new Error('<kpzi-navigation-drawer> has no divider.');
    return getComputedStyle(hr).backgroundColor;
  }

  get expectedDividerColor(): string {
    return tokenColor(this.host, '--kpzi-navigation-drawer-divider');
  }

  async click(label: string, options: { modifier?: 'Control' | 'Meta' | 'Shift' } = {}) {
    const link = this.link(label);
    // Keep the test page where it is: the click still runs the drawer's handler.
    const stay = (event: Event) => event.preventDefault();
    link.addEventListener('click', stay, { once: true });
    if (options.modifier) {
      await this.user.keyboard(`{${options.modifier}>}`);
      await this.user.click(link);
      await this.user.keyboard(`{/${options.modifier}}`);
    } else {
      await this.user.click(link);
    }
  }

  /** Moves keyboard focus to `label`'s link. */
  focus(label: string): Promise<void> {
    this.link(label).focus();
    return Promise.resolve();
  }

  /** Presses Enter on the focused destination, keeping the test page where it is. */
  async pressEnter(): Promise<void> {
    const stay = (event: Event) => event.preventDefault();
    this.host.addEventListener('click', stay, { once: true });
    await this.user.keyboard('{Enter}');
  }

  get accessibleName(): string {
    return this.inner.getAttribute('aria-label') ?? '';
  }

  get backgroundColor(): string {
    return getComputedStyle(this.inner).backgroundColor;
  }

  get expectedBackgroundColor(): string {
    return tokenColor(
      this.host,
      this.isModal
        ? '--kpzi-navigation-drawer-modal-background'
        : '--kpzi-navigation-drawer-background',
    );
  }

  get bounds(): DOMRect {
    return this.inner.getBoundingClientRect();
  }

  /** The name of the navigation landmark the destinations are in, or null when there is none. */
  get navigationLandmark(): string | null {
    const nav = this.shadow.querySelector('nav');
    return nav ? nav.getAttribute('aria-label') : null;
  }

  /** Whether the drawer takes space on the page (a closed modal drawer does not). */
  get isVisible(): boolean {
    const box = this.inner.getBoundingClientRect();
    return this.inner.checkVisibility() && box.width > 0 && box.height > 0;
  }

  async pressEscape(): Promise<void> {
    await this.user.keyboard('{Escape}');
  }

  async clickScrim(): Promise<void> {
    const box = this.bounds;
    await this.user.pointer({
      keys: '[MouseLeft]',
      target: this.inner,
      coords: { clientX: box.right + 20, clientY: box.top + 20 },
    });
  }
}
