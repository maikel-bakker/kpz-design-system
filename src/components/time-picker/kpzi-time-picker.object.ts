import {
  KpziComponentObject,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_TIME_PICKER_TAG } from './index';
import type { KpziTimePicker } from './kpzi-time-picker';

export class KpziTimePickerObject extends KpziComponentObject<KpziTimePicker> {
  static readonly tag = KPZI_TIME_PICKER_TAG;
  static all(root: ParentNode, options: KpziFindOptions = {}): KpziTimePickerObject[] {
    return [...root.querySelectorAll<KpziTimePicker>(KPZI_TIME_PICKER_TAG)].map(
      (host) => new KpziTimePickerObject(host, options.user),
    );
  }
  static get(
    root: ParentNode,
    label: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziTimePickerObject {
    return pickOne(
      KpziTimePickerObject.all(root, options),
      (o) => o.label,
      label,
      `<${KPZI_TIME_PICKER_TAG}>`,
    );
  }
  static find(
    root: ParentNode,
    label: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziTimePickerObject> {
    return waitForObject(() => KpziTimePickerObject.get(root, label, options), options.timeout);
  }
  static of(host: KpziTimePicker, user?: KpziUser): KpziTimePickerObject {
    return new KpziTimePickerObject(host, user);
  }
  get label(): string {
    return this.host.label;
  }
  get input(): HTMLInputElement {
    const input = this.shadow.querySelector<HTMLInputElement>('.kpzi-time-picker__input');
    if (!input) throw new Error('Time picker has no input.');
    return input;
  }
  get inner(): HTMLElement {
    return this.input;
  }
  get dialog(): HTMLDialogElement {
    const dialog = this.shadow.querySelector<HTMLDialogElement>('.kpzi-time-picker__dialog');
    if (!dialog) throw new Error('Time picker has no dialog.');
    return dialog;
  }
  get hour(): HTMLInputElement {
    return this.shadow.querySelector<HTMLInputElement>('[data-part="hour"]')!;
  }
  get minute(): HTMLInputElement {
    return this.shadow.querySelector<HTMLInputElement>('[data-part="minute"]')!;
  }
  get openButton(): HTMLButtonElement {
    return this.shadow.querySelector<HTMLButtonElement>('.kpzi-time-picker__open')!;
  }
  get isOpen(): boolean {
    return this.dialog.open;
  }
  get value(): string {
    return this.host.value;
  }
  get textColor(): string {
    return getComputedStyle(this.input).color;
  }
  async open(): Promise<void> {
    await this.user.click(this.openButton);
  }
  async cancel(): Promise<void> {
    await this.user.click(
      this.shadow.querySelector<HTMLButtonElement>('.kpzi-time-picker__action')!,
    );
  }
  async commit(): Promise<void> {
    await this.user.click(
      this.shadow.querySelectorAll<HTMLButtonElement>('.kpzi-time-picker__action')[1],
    );
  }
  protected get focusTarget(): HTMLElement {
    return this.input;
  }
}
