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
    return this.accessibleNameOf(this.input, this.host.label);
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
    const dialog = this.shadow
      .querySelector('kpzi-dialog')
      ?.shadowRoot?.querySelector<HTMLDialogElement>('dialog');
    if (!dialog) throw new Error('Time picker has no dialog.');
    return dialog;
  }
  get dialogHeadline(): string {
    return this.dialog.querySelector('h2')?.textContent ?? '';
  }
  get helperText(): string {
    return this.shadow.querySelector<HTMLElement>('.kpzi-text-field__helper')?.textContent ?? '';
  }
  get hour(): HTMLInputElement {
    return this.shadow.querySelector<HTMLInputElement>('[data-part="hour"]')!;
  }
  get minute(): HTMLInputElement {
    return this.shadow.querySelector<HTMLInputElement>('[data-part="minute"]')!;
  }
  get second(): HTMLInputElement {
    return this.shadow.querySelector<HTMLInputElement>('[data-part="second"]')!;
  }
  get periodGroup(): HTMLElement {
    return this.shadow.querySelector<HTMLElement>('[role="radiogroup"]')!;
  }
  get periodButtons(): HTMLButtonElement[] {
    return [...this.shadow.querySelectorAll<HTMLButtonElement>('[role="radio"]')];
  }
  get openButton(): HTMLButtonElement {
    return this.shadow.querySelector<HTMLButtonElement>('.kpzi-time-picker__toggle')!;
  }
  get modeButton(): HTMLButtonElement {
    return this.shadow.querySelector<HTMLButtonElement>('.kpzi-time-picker__mode')!;
  }
  get cancelButton(): HTMLButtonElement {
    return this.shadow.querySelectorAll<HTMLButtonElement>('[slot="actions"]')[0];
  }
  get confirmButton(): HTMLButtonElement {
    return this.shadow.querySelectorAll<HTMLButtonElement>('[slot="actions"]')[1];
  }
  get isOpen(): boolean {
    return this.dialog.open;
  }
  get value(): string {
    return this.host.value;
  }
  get isValid(): boolean {
    return this.host.checkValidity();
  }
  get dialButtons(): HTMLButtonElement[] {
    return [...this.shadow.querySelectorAll<HTMLButtonElement>('[data-hour]')];
  }
  dialButton(hour: number): HTMLButtonElement | undefined {
    return this.dialButtons.find((button) => Number(button.dataset.hour) === hour);
  }
  get dial(): HTMLElement {
    return this.shadow.querySelector<HTMLElement>('.kpzi-time-picker__dial')!;
  }
  get textColor(): string {
    return getComputedStyle(this.input).color;
  }
  async open(): Promise<void> {
    await this.user.click(this.openButton);
  }
  async toggleMode(): Promise<void> {
    await this.user.click(this.modeButton);
  }
  async selectPeriod(period: 'AM' | 'PM'): Promise<void> {
    const button = this.periodButtons.find((item) => item.dataset.period === period);
    if (!button) throw new Error(`Time picker has no ${period} period button.`);
    await this.user.click(button);
  }
  async typeHour(value: string): Promise<void> {
    await this.user.type(this.hour, value, {
      initialSelectionStart: 0,
      initialSelectionEnd: this.hour.value.length,
    });
  }
  async typeMinute(value: string): Promise<void> {
    await this.user.type(this.minute, value, {
      initialSelectionStart: 0,
      initialSelectionEnd: this.minute.value.length,
    });
  }
  async type(value: string): Promise<void> {
    await this.user.type(this.input, value, {
      initialSelectionStart: 0,
      initialSelectionEnd: this.input.value.length,
    });
  }
  async clear(): Promise<void> {
    await this.user.type(this.input, '{Backspace}', {
      initialSelectionStart: 0,
      initialSelectionEnd: this.input.value.length,
    });
  }
  async cancel(): Promise<void> {
    await this.user.click(this.cancelButton);
  }
  async commit(): Promise<void> {
    await this.user.click(this.confirmButton);
  }
  protected get focusTarget(): HTMLElement {
    return this.input;
  }
}
