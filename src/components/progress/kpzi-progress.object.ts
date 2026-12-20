import {
  KpziComponentObject,
  normaliseText,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_PROGRESS_TAG } from './index';
import type { KpziProgress, KpziProgressShape, KpziProgressSize } from './kpzi-progress';

/** Component Object Model for `<kpzi-progress>`. Queries only; progress has no user actions. */
export class KpziProgressObject extends KpziComponentObject<KpziProgress> {
  static readonly tag = KPZI_PROGRESS_TAG;

  static all(root: ParentNode, options: KpziFindOptions = {}): KpziProgressObject[] {
    return [...root.querySelectorAll<KpziProgress>(KPZI_PROGRESS_TAG)].map(
      (host) => new KpziProgressObject(host, options.user),
    );
  }

  static get(
    root: ParentNode,
    label: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziProgressObject {
    return pickOne(
      KpziProgressObject.all(root, options),
      (o) => o.accessibleName,
      label,
      `<${KPZI_PROGRESS_TAG}>`,
    );
  }

  static find(
    root: ParentNode,
    label: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziProgressObject> {
    return waitForObject(() => KpziProgressObject.get(root, label, options), options.timeout);
  }

  static of(host: KpziProgress, user?: KpziUser): KpziProgressObject {
    return new KpziProgressObject(host, user);
  }

  get inner(): HTMLProgressElement {
    const inner = this.shadow.querySelector<HTMLProgressElement>('.kpzi-progress');
    if (!inner) throw new Error('<kpzi-progress> rendered no inner element.');
    return inner;
  }

  get accessibleName(): string {
    return normaliseText(this.inner.getAttribute('aria-label'));
  }

  get value(): number | null {
    return this.host.value;
  }

  get max(): number {
    return this.host.max;
  }

  get shape(): KpziProgressShape {
    return this.host.shape;
  }

  get size(): KpziProgressSize {
    return this.host.size;
  }

  get isIndeterminate(): boolean {
    return this.inner.matches(':indeterminate');
  }

  get valueText(): string {
    return normaliseText(this.inner.getAttribute('aria-valuetext'));
  }

  /**
   * The `background` of the top-level rule that fills the native bar in this engine
   * (`::-webkit-progress-value` in Chromium and WebKit, `::-moz-progress-bar` in Firefox), or `''`
   * when the engine dropped it. Browsers drop a whole rule whose selector list names a pseudo-element
   * they do not know, which leaves the UA's default fill.
   */
  get nativeFillBackground(): string {
    const selectors = [
      '.kpzi-progress::-webkit-progress-value',
      '.kpzi-progress::-moz-progress-bar',
    ];
    for (const sheet of this.shadow.adoptedStyleSheets) {
      for (const rule of sheet.cssRules) {
        if (rule instanceof CSSStyleRule && selectors.includes(rule.selectorText)) {
          return rule.style.getPropertyValue('background');
        }
      }
    }
    return '';
  }

  /** The computed `background-image` of the rendered progress element (the circular arc). */
  get renderedBackgroundImage(): string {
    return getComputedStyle(this.inner).backgroundImage;
  }

  /** The computed indicator colour of the rendered progress element. */
  get renderedIndicatorColor(): string {
    return getComputedStyle(this.inner).color;
  }
}
