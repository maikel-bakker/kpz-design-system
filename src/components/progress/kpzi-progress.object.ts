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
}
