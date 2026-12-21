import { KpziElement, bool, str } from '../../core';
import '../icon';
import { badgeStyles } from '../badge/kpzi-badge.css';
import { navigationHostStyles, navigationStyles } from './kpzi-navigation.css';

export const navigationItemProps = {
  /** The destination's URL. */
  href: str(),
  /** Identifies the destination; `<kpzi-navigation value>` names the active one. */
  value: str(),
  /** Required. The visible label, and the link's name. */
  label: str(),
  /** The icon's name in the KPZI icon set. The app imports the icon. */
  icon: str(),
  /** The icon on the active destination. Defaults to `<icon>-filled`. */
  iconActive: str(),
  /** A count (`3`, `999+`) or `dot`. Empty: no badge. */
  badge: str(),
  /** What the badge means, added to the link's name: "3 new". Required for a `dot`. */
  badgeLabel: str(),
  /** Uses the full-width horizontal destination treatment inside a navigation drawer. */
  drawer: bool(),
};

let warnedMissingLabel = false;
let warnedDotLabel = false;

/**
 * `<kpzi-navigation-item>`: a destination in `<kpzi-navigation>`, rendered as a native link with
 * the same classes as the HTML/CSS layer. Its badge is the Badge component's `.kpzi-badge`.
 *
 * @csspart link - The destination link.
 */
export class KpziNavigationItem extends KpziElement({
  props: navigationItemProps,
  styles: [navigationStyles, badgeStyles, navigationHostStyles],
  shadow: { mode: 'open', delegatesFocus: true },
}) {
  readonly #link: HTMLAnchorElement;
  readonly #icon: HTMLElement;
  readonly #label: HTMLSpanElement;
  readonly #badge: HTMLSpanElement;
  readonly #badgeLabel: HTMLSpanElement;
  #active = false;

  constructor() {
    super();
    const link = document.createElement('a');
    link.className = 'kpzi-navigation__item';
    link.setAttribute('part', 'link');
    const indicator = document.createElement('span');
    indicator.className = 'kpzi-navigation__indicator';
    const anchor = document.createElement('span');
    anchor.className = 'kpzi-badge-anchor';
    const icon = document.createElement('kpzi-icon');
    icon.setAttribute('aria-hidden', 'true');
    const badge = document.createElement('span');
    badge.setAttribute('aria-hidden', 'true');
    anchor.append(icon, badge);
    indicator.append(anchor);
    const label = document.createElement('span');
    label.className = 'kpzi-navigation__label';
    const badgeLabel = document.createElement('span');
    badgeLabel.className = 'kpzi-navigation__badge-label';
    link.append(indicator, label, badgeLabel);
    this.renderRoot.append(link);
    this.#link = link;
    this.#icon = icon;
    this.#label = label;
    this.#badge = badge;
    this.#badgeLabel = badgeLabel;
    this.updateAll();
  }

  connectedCallback(): void {
    if (!warnedMissingLabel && !this.label) {
      warnedMissingLabel = true;
      console.warn('<kpzi-navigation-item>: set `label`; it is the destination’s name.', this);
    }
    if (!warnedDotLabel && this.badge === 'dot' && !this.badgeLabel) {
      warnedDotLabel = true;
      console.warn(
        '<kpzi-navigation-item>: a `dot` badge needs `badge-label`, or screen readers miss it.',
        this,
      );
    }
  }

  /** Whether this is the active destination (`aria-current="page"`). Set by `<kpzi-navigation>`. */
  get active(): boolean {
    return this.#active;
  }

  /** @internal Called by `<kpzi-navigation>`. */
  setActive(active: boolean): void {
    if (active === this.#active) return;
    this.#active = active;
    this.update();
  }

  protected override update(): void {
    this.#link.className = `kpzi-navigation__item${this.drawer ? ' kpzi-navigation__item--drawer' : ''}`;
    if (this.href) this.#link.href = this.href;
    else this.#link.removeAttribute('href');
    if (this.#active) this.#link.setAttribute('aria-current', 'page');
    else this.#link.removeAttribute('aria-current');

    const iconName =
      this.#active && this.icon ? this.iconActive || `${this.icon}-filled` : this.icon;
    if (iconName) this.#icon.setAttribute('name', iconName);
    else this.#icon.removeAttribute('name');
    this.#icon.hidden = !iconName;
    this.#label.textContent = this.label;

    const badge = this.badge;
    const dot = badge === 'dot';
    this.#badge.className = dot ? 'kpzi-badge kpzi-badge--dot' : 'kpzi-badge';
    this.#badge.textContent = badge && !dot ? badge : '';
    this.#badge.hidden = !badge;
    const meaning = this.badgeLabel || (dot ? '' : badge);
    // Read after the label: "Inbox, 3 new".
    this.#badgeLabel.textContent = meaning ? `, ${meaning}` : '';
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-navigation-item': KpziNavigationItem;
  }
}
