import {
  KpziComponentObject,
  normaliseText,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_FAB_TAG } from './index';
import type { KpziFab, KpziFabSize, KpziFabVariant } from './kpzi-fab';

/** Queries and user actions for `<kpzi-fab>`; assertions stay in interaction stories. */
export class KpziFabObject extends KpziComponentObject<KpziFab> {
  static readonly tag = KPZI_FAB_TAG;

  static all(root: ParentNode, options: KpziFindOptions = {}): KpziFabObject[] {
    return [...root.querySelectorAll<KpziFab>(KPZI_FAB_TAG)].map(
      (host) => new KpziFabObject(host, options.user),
    );
  }

  static get(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziFabObject {
    return pickOne(
      KpziFabObject.all(root, options),
      (o) => o.accessibleName,
      name,
      `<${KPZI_FAB_TAG}>`,
    );
  }

  static find(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziFabObject> {
    return waitForObject(() => KpziFabObject.get(root, name, options), options.timeout);
  }

  static of(host: KpziFab, user?: KpziUser): KpziFabObject {
    return new KpziFabObject(host, user);
  }

  get button(): HTMLButtonElement {
    const button = this.shadow.querySelector<HTMLButtonElement>('button');
    if (!button) throw new Error('<kpzi-fab> rendered no inner button.');
    return button;
  }

  get accessibleName(): string {
    return normaliseText(this.button.getAttribute('aria-label'));
  }
  get variant(): KpziFabVariant {
    return this.host.variant;
  }
  get size(): KpziFabSize {
    return this.host.size;
  }
  get isExtended(): boolean {
    return this.button.classList.contains('kpzi-fab--extended');
  }
  get isShrunk(): boolean {
    return this.button.getAttribute('data-shrunk') === 'true';
  }
  get isDisabled(): boolean {
    return this.button.disabled;
  }
  get renderedSize(): { width: number; height: number } {
    const box = this.button.getBoundingClientRect();
    return { width: box.width, height: box.height };
  }
  get backgroundColor(): string {
    return getComputedStyle(this.button).backgroundColor;
  }
  get transitionDuration(): string {
    return getComputedStyle(this.button).transitionDuration;
  }

  protected override get focusTarget(): Element {
    return this.button;
  }

  async click(): Promise<void> {
    await this.user.click(this.button);
  }
  focus(): Promise<void> {
    this.host.focus();
    return Promise.resolve();
  }
  async pressEnter(): Promise<void> {
    await this.focus();
    await this.user.keyboard('{Enter}');
  }
  async pressSpace(): Promise<void> {
    await this.focus();
    await this.user.keyboard(' ');
  }
}
