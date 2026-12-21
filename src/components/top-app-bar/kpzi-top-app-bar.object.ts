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

  /** The one `<kpzi-top-app-bar>` in `root` whose title matches `text`. Throws when there is not exactly one. */
  static get(
    root: ParentNode,
    text: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziTopAppBarObject {
    return pickOne(
      KpziTopAppBarObject.all(root, options),
      (o) => o.title,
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

  get collapsed(): boolean {
    return this.host.collapsed;
  }

  get heading(): HTMLElement {
    const heading = this.shadow.querySelector<HTMLElement>('.kpzi-top-app-bar__title');
    if (!heading) throw new Error('<kpzi-top-app-bar> rendered no title heading.');
    return heading;
  }

  get headingLevel(): number {
    return Number(this.heading.localName.slice(1));
  }

  /** The title text: what is assigned to the heading's default slot. */
  get title(): string {
    const slot = this.heading.querySelector('slot');
    const nodes = slot ? slot.assignedNodes({ flatten: true }) : [];
    return normaliseText(nodes.map((node) => node.textContent ?? '').join(''));
  }

  get height(): number {
    return this.inner.getBoundingClientRect().height;
  }

  /** Computed text colour of the inner element: a rendered-output check that the HTML/CSS layer applied. */
  get textColor(): string {
    return getComputedStyle(this.inner).color;
  }

  /** Computed fill of the bar (changes to `surface-raised` when scrolled). */
  get backgroundColor(): string {
    return getComputedStyle(this.inner).backgroundColor;
  }

  /** Computed shadow of the bar (`none` at rest, the level-2 elevation when scrolled). */
  get boxShadow(): string {
    return getComputedStyle(this.inner).boxShadow;
  }

  /** Rendered box of the title heading. */
  get titleRect(): DOMRect {
    return this.heading.getBoundingClientRect();
  }

  /** Computed expanded-title bottom padding, used to verify collapsed alignment resets it. */
  get titlePaddingBlockEnd(): string {
    return getComputedStyle(this.heading).paddingBlockEnd;
  }

  /** Rendered box of each slotted navigation control. */
  get navigationRects(): DOMRect[] {
    return this.#slotted('navigation').map((el) => el.getBoundingClientRect());
  }

  /** Rendered box of each slotted action. */
  get actionRects(): DOMRect[] {
    return this.#slotted('actions').map((el) => el.getBoundingClientRect());
  }

  /** Whether the title overflows its box and is cut off with an ellipsis. */
  get titleTruncated(): boolean {
    return this.heading.scrollWidth > this.heading.clientWidth;
  }

  /** Whether a multi-line title is clamped vertically by its line limit. */
  get titleClamped(): boolean {
    return this.heading.scrollHeight > this.heading.clientHeight;
  }

  /** The element named by `scroll-target`, looked up in the bar's root. */
  get scrollTargetElement(): HTMLElement {
    const root = this.host.getRootNode() as Document | ShadowRoot;
    const target = root.getElementById(this.host.scrollTarget);
    if (!(target instanceof HTMLElement)) {
      throw new Error(`No scroll target with id "${this.host.scrollTarget}".`);
    }
    return target;
  }

  // ---- Actions ----

  /** Moves keyboard focus to the next element in the Tab order, as the Tab key does. */
  async pressTab(): Promise<void> {
    await this.user.tab();
  }

  /**
   * Scrolls the `scroll-target` element to `top` pixels. user-event has no scroll action; setting
   * `scrollTop` moves the content as a wheel or touch scroll would, and the bar's IntersectionObserver
   * reacts to the real layout change. IntersectionObserver reports during a rendering update, so
   * wait for rendered frames before and after: a busy or throttled test page (Firefox running many
   * files at once) may not have delivered the bar's first observation yet.
   */
  async scrollContentTo(top: number): Promise<void> {
    await nextFrames(2);
    this.scrollTargetElement.scrollTop = top;
    await nextFrames(2);
  }

  #slotted(name: string): Element[] {
    return [...this.host.querySelectorAll(`:scope > [slot="${name}"]`)];
  }
}

function nextFrames(count: number): Promise<void> {
  return new Promise((resolve) => {
    const step = (left: number) =>
      left === 0 ? resolve() : requestAnimationFrame(() => step(left - 1));
    step(count);
  });
}
