import {
  KpziComponentObject,
  normaliseText,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_CHIP_TAG } from './index';
import type { KpziChip, KpziChipType } from './kpzi-chip';

export class KpziChipObject extends KpziComponentObject<KpziChip> {
  static readonly tag = KPZI_CHIP_TAG;
  static all(root: ParentNode, options: KpziFindOptions = {}): KpziChipObject[] {
    return [...root.querySelectorAll<KpziChip>(KPZI_CHIP_TAG)].map(
      (host) => new KpziChipObject(host, options.user),
    );
  }
  static get(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziChipObject {
    return pickOne(
      KpziChipObject.all(root, options),
      (o) => o.accessibleName,
      name,
      `<${KPZI_CHIP_TAG}>`,
    );
  }
  static find(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziChipObject> {
    return waitForObject(() => KpziChipObject.get(root, name, options), options.timeout);
  }
  static of(host: KpziChip, user?: KpziUser): KpziChipObject {
    return new KpziChipObject(host, user);
  }
  get inner(): HTMLButtonElement {
    return this.shadow.querySelector<HTMLButtonElement>('.kpzi-chip')!;
  }
  get removeButton(): HTMLButtonElement {
    return this.shadow.querySelector<HTMLButtonElement>('.kpzi-chip__remove')!;
  }
  get accessibleName(): string {
    return normaliseText(this.inner.getAttribute('aria-label'));
  }
  get text(): string {
    return this.host.label;
  }
  get type(): KpziChipType {
    return this.host.type;
  }
  get isSelected(): boolean {
    return this.host.selected;
  }
  get isDisabled(): boolean {
    return this.inner.disabled;
  }
  /** Focus is delegated to the inner chip button: `isFocused` and `isFocusVisible` check it. */
  protected override get focusTarget(): Element {
    return this.inner;
  }
  /** Computed fill of the chip (`background-color`): the selected colour when selected. */
  get containerColor(): string {
    return getComputedStyle(this.inner).backgroundColor;
  }
  get tabIndex(): number {
    return this.host.tabIndex;
  }
  get removeLabel(): string {
    return normaliseText(this.removeButton.getAttribute('aria-label'));
  }
  async click(): Promise<void> {
    await this.user.click(this.inner);
  }
  async clickRemove(): Promise<void> {
    await this.user.click(this.removeButton);
  }
  async press(key: string): Promise<void> {
    this.host.focusControl();
    await this.user.keyboard(`{${key}}`);
  }
  focus(): Promise<void> {
    this.host.focusControl();
    return Promise.resolve();
  }
}
