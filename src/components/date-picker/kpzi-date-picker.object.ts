import {
  KpziComponentObject,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_DATE_PICKER_TAG } from './index';
import type { KpziDatePicker } from './kpzi-date-picker';

export class KpziDatePickerObject extends KpziComponentObject<KpziDatePicker> {
  static readonly tag = KPZI_DATE_PICKER_TAG;
  static all(root: ParentNode, options: KpziFindOptions = {}): KpziDatePickerObject[] {
    return [...root.querySelectorAll<KpziDatePicker>(KPZI_DATE_PICKER_TAG)].map(
      (host) => new KpziDatePickerObject(host, options.user),
    );
  }
  static get(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziDatePickerObject {
    return pickOne(
      KpziDatePickerObject.all(root, options),
      (o) => o.label,
      name,
      `<${KPZI_DATE_PICKER_TAG}>`,
    );
  }
  static find(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziDatePickerObject> {
    return waitForObject(() => KpziDatePickerObject.get(root, name, options), options.timeout);
  }
  static of(host: KpziDatePicker, user?: KpziUser): KpziDatePickerObject {
    return new KpziDatePickerObject(host, user);
  }
  get input(): HTMLInputElement {
    return this.shadow.querySelector<HTMLInputElement>('.kpzi-date-picker__input')!;
  }
  get button(): HTMLButtonElement {
    return this.shadow.querySelector<HTMLButtonElement>('.kpzi-date-picker__calendar-button')!;
  }
  get calendar(): HTMLElement {
    return this.shadow.querySelector<HTMLElement>('.kpzi-calendar')!;
  }
  get label(): string {
    return this.shadow.querySelector('.kpzi-date-picker__label-text')?.textContent || '';
  }
  get value(): string {
    return this.host.value;
  }
  get isOpen(): boolean {
    return (
      this.calendar.matches(':popover-open') ||
      this.shadow.querySelector('kpzi-dialog')?.open === true
    );
  }
  get selectedDay(): HTMLElement | null {
    return this.calendar.querySelector('.kpzi-calendar__day--selected');
  }
  get surfaceColor(): string {
    return getComputedStyle(this.calendar).backgroundColor;
  }
  async open(): Promise<void> {
    await this.user.click(this.button);
  }
  async press(key: string): Promise<void> {
    await this.user.keyboard(key);
  }
}
