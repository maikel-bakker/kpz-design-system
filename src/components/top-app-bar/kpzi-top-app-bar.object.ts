import {
  KpziComponentObject,
  normaliseText,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_TOP_APP_BAR_TAG } from './index';
import type { KpziTopAppBar, KpziTopAppBarVariant } from './kpzi-top-app-bar';

/**
 * Component object for `<kpzi-top-app-bar>` (see `src/testing/kpzi-component-object.ts` and
 * `.agents/skills/interaction-testing/SKILL.md`). Queries and actions only; no assertions.
 *
 * The title is the accessible name users see, while slotted navigation and actions remain the
 * controls users operate. The object exposes the rendered heading and state without assertions.
 */
export class KpziTopAppBarObject extends KpziComponentObject<KpziTopAppBar> {
  static readonly tag = KPZI_TOP_APP_BAR_TAG;

  // ---- Finders ----

  /** Every `<kpzi-top-app-bar>` inside `root`, in document order. */
  static all(root: ParentNode, options: KpziFindOptions = {}): KpziTopAppBarObject[] {
    return [...root.querySelectorAll<KpziTopAppBar>(KPZI_TOP_APP_BAR_TAG)].map(
      (host) => new KpziTopAppBarObject(host, options.user),
    );
  }

  /** The one `<kpzi-top-app-bar>` in `root` whose text matches `text`. Throws when there is not exactly one. */
  static get(
    root: ParentNode,
    text: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziTopAppBarObject {
    return pickOne(
      KpziTopAppBarObject.all(root, options),
      (o) => o.text,
      text,
      `<${KPZI_TOP_APP_BAR_TAG}>`,
    );
  }

  /** Like `get`, but waits for the element to appear. */
  static find(
    root: ParentNode,
    text: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziTopAppBarObject> {
    return waitForObject(() => KpziTopAppBarObject.get(root, text, options), options.timeout);
  }

  /** Wraps an existing host element. */
  static of(host: KpziTopAppBar, user?: KpziUser): KpziTopAppBarObject {
    return new KpziTopAppBarObject(host, user);
  }

  // ---- Queries ----

  /** The inner layout element. */
  get inner(): HTMLElement {
    const inner = this.shadow.querySelector<HTMLElement>('.kpzi-top-app-bar');
    if (!inner) throw new Error('<kpzi-top-app-bar> rendered no inner element.');
    return inner;
  }

  /** Visible text (the default slot). */
  get text(): string {
    return normaliseText(this.host.textContent);
  }

  get variant(): KpziTopAppBarVariant {
    return this.host.variant;
  }

  get scrolled(): boolean {
    return this.host.scrolled;
  }

  get heading(): HTMLElement {
    const heading = this.shadow.querySelector<HTMLElement>('.kpzi-top-app-bar__title');
    if (!heading) throw new Error('<kpzi-top-app-bar> rendered no title heading.');
    return heading;
  }

  get headingLevel(): number {
    return Number(this.heading.localName.slice(1));
  }

  get title(): string {
    return normaliseText(this.heading.textContent);
  }

  get height(): number {
    return this.inner.getBoundingClientRect().height;
  }

  /**
   * Computed text colour of the inner element: a rendered-output check that the HTML/CSS layer
   * applied. TODO: replace or add a getter for the component's key visual (indicator colour,
   * selected state, placement).
   */
  get textColor(): string {
    return getComputedStyle(this.inner).color;
  }
}
