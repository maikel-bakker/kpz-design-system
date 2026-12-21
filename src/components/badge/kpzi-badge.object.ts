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

  /**
   * Computed text colour of the inner element: a rendered-output check that the HTML/CSS layer
   * applied. TODO: replace or add a getter for the component's key visual (indicator colour,
   * selected state, placement).
   */
  get textColor(): string {
    return getComputedStyle(this.inner).color;
  }

  // TODO: if the host delegates focus to an inner control, override `focusTarget` to return
  // it, so `isFocused` and `isFocusVisible` check the control and not the host.

  // ---- Actions ----
  // TODO: click, keyboard and other user actions, through `this.user` only: never
  // `dispatchEvent` or `new KeyboardEvent()` (ESLint rejects them).
}
