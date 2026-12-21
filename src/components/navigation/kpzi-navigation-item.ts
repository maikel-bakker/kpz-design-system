import { KpziElement, str } from '../../core';
import '../icon';
import { navigationHostStyles, navigationStyles } from './kpzi-navigation.css';

export const navigationItemProps = {
  href: str('#'),
  value: str(),
  label: str(),
  icon: str('home'),
  iconActive: str(),
  badge: str(),
  badgeLabel: str(),
};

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
    'kpzi-navigation-item': KpziNavigationItem;
  }
}
