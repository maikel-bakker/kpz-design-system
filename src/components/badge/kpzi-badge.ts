import { KpziElement, num, str } from '../../core';
import { badgeHostStyles, badgeStyles } from './kpzi-badge.css';
import type { BADGE_VARIANTS } from './kpzi-badge.css';

export type KpziBadgeVariant = (typeof BADGE_VARIANTS)[number];

export const KPZI_BADGE_DEFAULT_VARIANT: KpziBadgeVariant = 'dot';

/**
 * The public attribute/property API of `<kpzi-badge>`. Each key is a reflecting property; its attribute
 * is the kebab-case form. The React adapter props and the JSX attribute types are derived from this
 * object, so add or change props here only.
 *
 * `value` is null for the decorative dot and a number for a count. `max` caps the displayed count.
 */
export const badgeProps = {
  /** Number to show. Omit or set null for the decorative dot. */
  value: num(null),
  /** Counts above this value render as `{max}+`. */
  max: num(999),
  /** Optional accessible description. Without it the badge is decorative and hidden from AT. */
  label: str(),
};

/**
 * `<kpzi-badge>`.
 *
 * Visuals come from the HTML/CSS layer (`badge.css`): the inner element carries the same
 * `.kpzi-badge` classes as plain HTML and the shadow root adopts that stylesheet. This class adds
 * behaviour only.
 *
 * A small status marker for a dot or count, commonly attached to an icon button or navigation
 * destination. It is decorative by default; provide `label` when the marker itself must be exposed.
 * @slot - Content.
 * @csspart badge - The inner native `<span>`.
 */
export class KpziBadge extends KpziElement({
  props: badgeProps,
  styles: [badgeStyles, badgeHostStyles],
  shadow: { mode: 'open' },
}) {
  readonly #inner: HTMLElement;

  constructor() {
    super();
    const inner = document.createElement('span');
    inner.className = 'kpzi-badge';
    inner.setAttribute('part', 'badge');
    inner.append(document.createElement('slot'));
    this.renderRoot.append(inner);
    this.#inner = inner;
    this.updateAll();
  }

  /** Writes the current state into the shadow DOM. */
  protected override update(): void {
    const isDot = this.value === null;
    const max = Math.max(this.max, 0);
    const displayValue = isDot
      ? ''
      : `${Math.min(Math.max(this.value!, 0), max)}${this.value! > max ? '+' : ''}`;
    this.#inner.className = `kpzi-badge kpzi-badge--${isDot ? 'dot' : 'count'}`;
    this.#inner.textContent = displayValue;
    if (this.label.trim()) {
      this.#inner.setAttribute('role', 'img');
      this.#inner.setAttribute('aria-label', this.label);
      this.#inner.removeAttribute('aria-hidden');
    } else {
      this.#inner.removeAttribute('role');
      this.#inner.removeAttribute('aria-label');
      this.#inner.setAttribute('aria-hidden', 'true');
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-badge': KpziBadge;
  }
}
