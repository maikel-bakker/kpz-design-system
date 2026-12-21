import {
  KpziComponentObject,
  normaliseText,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_BADGE_TAG } from './index';
import type { KpziBadge, KpziBadgeVariant } from './kpzi-badge';

/**
 * Component object for `<kpzi-badge>` (see `src/testing/kpzi-component-object.ts` and
 * `.agents/skills/interaction-testing/SKILL.md`). Queries and actions only; no assertions.
 *
 * Badges are decorative by default, so finders use their rendered text. A labelled badge can also
 * be found by its accessible name through `accessibleName`.
 */
export class KpziBadgeObject extends KpziComponentObject<KpziBadge> {
  static readonly tag = KPZI_BADGE_TAG;

  // ---- Finders ----

  /** Every `<kpzi-badge>` inside `root`, in document order. */
  static all(root: ParentNode, options: KpziFindOptions = {}): KpziBadgeObject[] {
    return [...root.querySelectorAll<KpziBadge>(KPZI_BADGE_TAG)].map(
      (host) => new KpziBadgeObject(host, options.user),
    );
  }

  /** The one `<kpzi-badge>` in `root` whose text matches `text`. Throws when there is not exactly one. */
  static get(
    root: ParentNode,
    text: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziBadgeObject {
    return pickOne(KpziBadgeObject.all(root, options), (o) => o.text, text, `<${KPZI_BADGE_TAG}>`);
  }

  /** Like `get`, but waits for the element to appear. */
  static find(
    root: ParentNode,
    text: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziBadgeObject> {
    return waitForObject(() => KpziBadgeObject.get(root, text, options), options.timeout);
  }

  /** Wraps an existing host element. */
  static of(host: KpziBadge, user?: KpziUser): KpziBadgeObject {
    return new KpziBadgeObject(host, user);
  }

  // ---- Queries ----

  /** The inner native `<span>`. */
  get inner(): HTMLElement {
    const inner = this.shadow.querySelector<HTMLElement>('.kpzi-badge');
    if (!inner) throw new Error('<kpzi-badge> rendered no inner element.');
    return inner;
  }

  /** Visible text (the default slot). */
  get text(): string {
    return normaliseText(this.inner.textContent);
  }

  get variant(): KpziBadgeVariant {
    return this.host.value === null ? 'dot' : 'count';
  }

  get value(): number | null {
    return this.host.value;
  }
  get displayText(): string {
    return normaliseText(this.inner.textContent);
  }
  get accessibleName(): string {
    return normaliseText(this.inner.getAttribute('aria-label'));
  }
  get isDecorative(): boolean {
    return this.inner.getAttribute('aria-hidden') === 'true';
  }

  /** Computed fill of the badge: the rendered-output check that the HTML/CSS layer applied. */
  get backgroundColor(): string {
    return getComputedStyle(this.inner).backgroundColor;
  }

  /**
   * How far the badge sticks out past its anchor's inline-end edge, in CSS px, in the anchor's
   * direction (right edge left-to-right, left edge right-to-left). The anchor is the badge's
   * `.kpzi-badge-anchor` parent.
   */
  get inlineEndOverhang(): number {
    const anchor = this.host.parentElement?.firstElementChild;
    if (!anchor || anchor === this.host) throw new Error('<kpzi-badge> has no anchor before it.');
    const a = anchor.getBoundingClientRect();
    const b = this.host.getBoundingClientRect();
    return getComputedStyle(this.host).direction === 'rtl' ? a.left - b.left : b.right - a.right;
  }

  /**
   * How far the badge's inline-start edge sits inside its anchor's inline-end edge, in CSS px, in
   * the anchor's direction.
   */
  get inlineOverlap(): number {
    const anchor = this.host.parentElement?.firstElementChild;
    if (!anchor || anchor === this.host) throw new Error('<kpzi-badge> has no anchor before it.');
    const a = anchor.getBoundingClientRect();
    const b = this.host.getBoundingClientRect();
    return getComputedStyle(this.host).direction === 'rtl' ? b.right - a.left : a.right - b.left;
  }

  /** How far the badge sticks out above its anchor's block-start edge, in CSS px. */
  get blockStartOverhang(): number {
    const anchor = this.host.parentElement?.firstElementChild;
    if (!anchor || anchor === this.host) throw new Error('<kpzi-badge> has no anchor before it.');
    return anchor.getBoundingClientRect().top - this.host.getBoundingClientRect().top;
  }

  // No focus target and no actions: the badge is never focusable or interactive. Its meaning is
  // part of its anchor's accessible name.
}
