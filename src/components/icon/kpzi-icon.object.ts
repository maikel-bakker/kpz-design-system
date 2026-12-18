import {
  KpziComponentObject,
  normaliseText,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_ICON_TAG } from './index';
import type { KpziIcon, KpziIconSize } from './kpzi-icon';

/**
 * Component object for `<kpzi-icon>` (see `src/testing/kpzi-component-object.ts` and
 * `.agents/skills/interaction-testing/SKILL.md`). Queries only: an icon has no actions of its
 * own. No assertions.
 *
 * Icons are found by name (`arrow-back`), not by accessible name, because most icons are
 * decorative and have none.
 */
export class KpziIconObject extends KpziComponentObject<KpziIcon> {
  static readonly tag = KPZI_ICON_TAG;

  // ---- Finders ----

  /** Every `<kpzi-icon>` inside `root`, in document order. */
  static all(root: ParentNode, options: KpziFindOptions = {}): KpziIconObject[] {
    return [...root.querySelectorAll<KpziIcon>(KPZI_ICON_TAG)].map(
      (host) => new KpziIconObject(host, options.user),
    );
  }

  /** The one `<kpzi-icon>` in `root` with this icon name. Throws when there is not exactly one. */
  static get(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziIconObject {
    return pickOne(KpziIconObject.all(root, options), (o) => o.name, name, `<${KPZI_ICON_TAG}>`);
  }

  /** Like `get`, but waits for the element to appear. */
  static find(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziIconObject> {
    return waitForObject(() => KpziIconObject.get(root, name, options), options.timeout);
  }

  /** Wraps an existing host element. */
  static of(host: KpziIcon, user?: KpziUser): KpziIconObject {
    return new KpziIconObject(host, user);
  }

  // ---- Queries ----

  /** The inner `<svg>`. */
  get svg(): SVGSVGElement {
    const svg = this.shadow.querySelector<SVGSVGElement>('svg.kpzi-icon');
    if (!svg) throw new Error('<kpzi-icon> rendered no inner <svg>.');
    return svg;
  }

  /** The icon name (`name` attribute). */
  get name(): string {
    return this.host.name;
  }

  get size(): KpziIconSize {
    return this.host.size;
  }

  /** True when the name is registered and the glyph is drawn. */
  get isDrawn(): boolean {
    return Boolean(this.svg.querySelector('path')?.getAttribute('d'));
  }

  /** Hidden from assistive technology: no `label`, so the icon is decorative. */
  get isDecorative(): boolean {
    return this.svg.getAttribute('aria-hidden') === 'true';
  }

  /** The ARIA role of the inner `<svg>`: `img` when labelled, otherwise `null`. */
  get role(): string | null {
    return this.svg.getAttribute('role');
  }

  /** Accessible name: the `label`, or empty for a decorative icon. */
  get accessibleName(): string {
    return normaliseText(this.svg.getAttribute('aria-label'));
  }

  /** Rendered width and height in CSS pixels. */
  get renderedSize(): { width: number; height: number } {
    const { width, height } = this.svg.getBoundingClientRect();
    return { width, height };
  }

  /** The text colour of the host: what `currentColor` resolves to. */
  get contextColor(): string {
    return getComputedStyle(this.host).color;
  }

  /** The computed fill of the drawn glyph. */
  get fill(): string {
    return getComputedStyle(this.svg).fill;
  }

  /** Directional icon: carries the mirror modifier from the registry. */
  get isDirectional(): boolean {
    return this.svg.classList.contains('kpzi-icon--mirror');
  }

  /** Drawn flipped: a directional icon in a right-to-left context. */
  get isMirrored(): boolean {
    const transform = getComputedStyle(this.svg).transform;
    return transform !== 'none' && new DOMMatrixReadOnly(transform).a < 0;
  }
}
