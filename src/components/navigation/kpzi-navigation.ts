import { KpziElement, oneOf, str } from '../../core';
import '../icon';
import '../../icons/home';
import '../../icons/home-filled';
import '../../icons/person';
import '../../icons/person-filled';
import '../../icons/settings';
import '../../icons/settings-filled';
import { NAVIGATION_LAYOUTS, navigationHostStyles, navigationStyles } from './kpzi-navigation.css';

export type KpziNavigationLayout = (typeof NAVIGATION_LAYOUTS)[number];
export const KPZI_NAVIGATION_DEFAULT_LAYOUT: KpziNavigationLayout = 'auto';

export const navigationProps = {
  label: str('Main navigation'),
  layout: oneOf(NAVIGATION_LAYOUTS, KPZI_NAVIGATION_DEFAULT_LAYOUT),
  value: str(),
};

export const navigationItemProps = {
  href: str('#'),
  value: str(),
  label: str(),
  icon: str('home'),
  iconActive: str(),
  badge: str(),
  badgeLabel: str(),
};

/** Adaptive navigation bar/rail with native links and page-current state. */
export class KpziNavigation extends KpziElement({
  props: navigationProps,
  styles: [navigationStyles, navigationHostStyles],
  shadow: { mode: 'open' },
}) {
  readonly #inner: HTMLElement;
  readonly #observer = new MutationObserver(() => this.#sync());

  constructor() {
    super();
    const inner = document.createElement('nav');
    inner.className = 'kpzi-navigation';
    inner.setAttribute('part', 'navigation');
    const leading = document.createElement('div');
    leading.className = 'kpzi-navigation__leading';
    const leadingSlot = document.createElement('slot');
    leadingSlot.name = 'leading';
    leading.append(leadingSlot);
    const list = document.createElement('div');
    list.className = 'kpzi-navigation__list';
    const slot = document.createElement('slot');
    slot.name = 'item';
    list.append(slot);
    inner.append(leading, list);
    this.renderRoot.append(inner);
    this.#inner = inner;
    this.addEventListener('click', this.#onClick);
    slot.addEventListener('slotchange', () => this.#sync());
    this.updateAll();
  }

  connectedCallback(): void {
    this.#observer.observe(this, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['value', 'href', 'label', 'badge'],
    });
    this.#sync();
  }

  disconnectedCallback(): void {
    this.#observer.disconnect();
  }

  protected override update(): void {
    this.#inner.className = `kpzi-navigation kpzi-navigation--${this.layout}`;
    this.#inner.setAttribute('aria-label', this.label);
    this.#sync();
  }

  #items(): KpziNavigationItem[] {
    return [...this.children].filter(
      (child) => child.localName === 'kpzi-navigation-item',
    ) as KpziNavigationItem[];
  }

  #sync(): void {
    const items = this.#items();
    const requested =
      this.value || items.find((item) => item.active)?.value || items[0]?.value || '';
    const active = items.find((item) => item.value === requested) ?? items[0];
    if (active && this.value !== active.value) this.value = active.value;
    items.forEach((item) => {
      item.slot = 'item';
      item.setActive(item === active);
    });
  }

  #onClick = (event: MouseEvent): void => {
    const item = event
      .composedPath()
      .find(
        (node): node is KpziNavigationItem =>
          node instanceof HTMLElement && node.localName === 'kpzi-navigation-item',
      );
    if (!item || event.defaultPrevented) return;
    const previous = this.value;
    this.value = item.value;
    this.#sync();
    if (previous !== this.value)
      this.dispatchEvent(
        new CustomEvent('change', {
          bubbles: true,
          composed: true,
          detail: { value: this.value, item },
        }),
      );
  };
}

/** A destination link managed by `<kpzi-navigation>`. */
export class KpziNavigationItem extends KpziElement({
  props: navigationItemProps,
  styles: [navigationStyles, navigationHostStyles],
  shadow: { mode: 'open', delegatesFocus: true },
}) {
  readonly #link: HTMLAnchorElement;
  readonly #indicator: HTMLSpanElement;
  readonly #label: HTMLSpanElement;
  readonly #badge: HTMLSpanElement;
  readonly #badgeLabel: HTMLSpanElement;

  constructor() {
    super();
    const link = document.createElement('a');
    link.className = 'kpzi-navigation__item';
    const indicator = document.createElement('span');
    indicator.className = 'kpzi-navigation__indicator';
    const badge = document.createElement('span');
    badge.className = 'kpzi-navigation__badge';
    badge.setAttribute('aria-hidden', 'true');
    const badgeLabel = document.createElement('span');
    badgeLabel.className = 'kpzi-navigation__badge-label';
    indicator.append(badge);
    const label = document.createElement('span');
    label.className = 'kpzi-navigation__label';
    link.append(indicator, label, badgeLabel);
    this.renderRoot.append(link);
    this.#link = link;
    this.#indicator = indicator;
    this.#label = label;
    this.#badge = badge;
    this.#badgeLabel = badgeLabel;
    this.updateAll();
  }

  get active(): boolean {
    return this.#link.getAttribute('aria-current') === 'page';
  }
  setActive(active: boolean): void {
    if (active) this.#link.setAttribute('aria-current', 'page');
    else this.#link.removeAttribute('aria-current');
    this.update();
  }
  focusLink(): void {
    this.#link.focus();
  }

  protected override update(): void {
    this.#link.href = this.href;
    const iconName = this.active ? this.iconActive || `${this.icon}-filled` : this.icon;
    const icon = this.#indicator.querySelector('kpzi-icon') ?? document.createElement('kpzi-icon');
    icon.setAttribute('name', iconName);
    icon.setAttribute('aria-hidden', 'true');
    if (!icon.parentElement) this.#indicator.prepend(icon);
    this.#label.textContent = this.label;
    const badge = this.badge;
    this.#badge.textContent = badge && badge !== 'dot' ? badge : '';
    this.#badge.hidden = !badge;
    const badgeText =
      badge && badge !== 'dot'
        ? this.badgeLabel || badge
        : badge === 'dot'
          ? this.badgeLabel || 'new'
          : '';
    this.#badgeLabel.textContent = badgeText;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-navigation': KpziNavigation;
    'kpzi-navigation-item': KpziNavigationItem;
  }
}
