import {
  KpziComponentObject,
  pickOne,
  tokenColor,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_DATE_RANGE_PICKER_TAG } from './index';
import type { KpziDateRangePicker } from './kpzi-date-range-picker';

export class KpziDateRangePickerObject extends KpziComponentObject<KpziDateRangePicker> {
  static readonly tag = KPZI_DATE_RANGE_PICKER_TAG;
  static all(root: ParentNode, options: KpziFindOptions = {}): KpziDateRangePickerObject[] {
    return [...root.querySelectorAll<KpziDateRangePicker>(KPZI_DATE_RANGE_PICKER_TAG)].map(
      (host) => new KpziDateRangePickerObject(host, options.user),
    );
  }
  static get(root: ParentNode, name: string | RegExp, options: KpziFindOptions = {}) {
    return pickOne(
      this.all(root, options),
      (o) => o.label,
      name,
      `<${KPZI_DATE_RANGE_PICKER_TAG}>`,
    );
  }
  static find(root: ParentNode, name: string | RegExp, options: KpziFindOptions = {}) {
    return waitForObject(() => this.get(root, name, options), options.timeout);
  }
  static of(host: KpziDateRangePicker, user?: KpziUser): KpziDateRangePickerObject {
    return new this(host, user);
  }
  get startInput(): HTMLInputElement {
    return this.shadow.querySelector<HTMLInputElement>('#start-input')!;
  }
  get endInput(): HTMLInputElement {
    return this.shadow.querySelector<HTMLInputElement>('#end-input')!;
  }
  get toggle(): HTMLButtonElement {
    return this.shadow.querySelector<HTMLButtonElement>('.kpzi-date-range-picker__toggle')!;
  }
  get label(): string {
    return this.shadow.querySelector('.kpzi-date-range-picker__legend')?.textContent ?? '';
  }
  get group(): HTMLFieldSetElement {
    return this.shadow.querySelector('fieldset.kpzi-date-range-picker')!;
  }
  get groupLabel(): string {
    return this.group.querySelector('legend')?.textContent ?? '';
  }
  get startLabel(): string {
    return this.startInput.labels?.[0]?.textContent?.trim() ?? '';
  }
  get endLabel(): string {
    return this.endInput.labels?.[0]?.textContent?.trim() ?? '';
  }
  get startDescription(): string {
    const id = this.startInput.getAttribute('aria-describedby');
    return id ? (this.shadow.getElementById(id)?.textContent ?? '') : '';
  }
  get endDescription(): string {
    const id = this.endInput.getAttribute('aria-describedby');
    return id ? (this.shadow.getElementById(id)?.textContent ?? '') : '';
  }
  get start(): string {
    return this.host.start;
  }
  get end(): string {
    return this.host.end;
  }
  get isValid(): boolean {
    return this.host.checkValidity();
  }
  get isInvalidShown(): boolean {
    return this.startInput.getAttribute('aria-invalid') === 'true';
  }
  get hasCustomError(): boolean {
    return this.host.validity.customError;
  }
  get hasRangeUnderflow(): boolean {
    return this.host.validity.rangeUnderflow;
  }
  get hasRangeOverflow(): boolean {
    return this.host.validity.rangeOverflow;
  }
  get isOpen(): boolean {
    return this.host.open;
  }
  get isModal(): boolean {
    return this.shadow.querySelector('kpzi-dialog')?.shadowRoot?.querySelector(':modal') != null;
  }
  get expanded(): string | null {
    return this.toggle.getAttribute('aria-expanded');
  }
  get calendar(): HTMLElement | null {
    return this.shadow.querySelector<HTMLElement>('.kpzi-calendar');
  }
  get focusedDay(): string {
    const e = this.shadow.activeElement;
    return e?.classList.contains('kpzi-calendar__day') ? (e.getAttribute('aria-label') ?? '') : '';
  }
  get tabStops(): string[] {
    return this.days.filter((d) => d.tabIndex === 0).map((d) => d.getAttribute('aria-label') ?? '');
  }
  get days(): HTMLButtonElement[] {
    return [...(this.calendar?.querySelectorAll<HTMLButtonElement>('.kpzi-calendar__day') ?? [])];
  }
  day(name: string): HTMLButtonElement {
    const d = /^\d{4}-\d{2}-\d{2}$/.test(name)
      ? this.days.find((x) => x.dataset.date === name)
      : this.days.find((x) => x.getAttribute('aria-label') === name);
    if (!d) throw new Error(`No day ${name}`);
    return d;
  }
  get inRangeCount(): number {
    return this.calendar?.querySelectorAll('.kpzi-calendar__cell--in-range').length ?? 0;
  }
  get calendarBackground(): string {
    return this.calendar ? getComputedStyle(this.calendar).backgroundColor : '';
  }
  get expectedCalendarBackground(): string {
    return tokenColor(this.host, '--kpzi-date-range-picker-calendar-background');
  }
  get toggleHasFocus(): boolean {
    return this.shadow.activeElement === this.toggle;
  }
  get focusedDate(): string {
    return (this.shadow.activeElement as HTMLElement | null)?.dataset.date ?? '';
  }
  async open(): Promise<void> {
    await this.user.click(this.toggle);
  }
  async typeStart(text: string): Promise<void> {
    await this.user.type(this.startInput, text, {
      initialSelectionStart: 0,
      initialSelectionEnd: this.startInput.value.length,
    });
  }
  async typeEnd(text: string): Promise<void> {
    await this.user.type(this.endInput, text, {
      initialSelectionStart: 0,
      initialSelectionEnd: this.endInput.value.length,
    });
  }
  async press(key: string): Promise<void> {
    await this.user.keyboard(key);
  }
  async clickDay(name: string): Promise<void> {
    await this.user.click(this.day(name));
  }
  async clickDialogButton(name: string): Promise<void> {
    const b = [...this.shadow.querySelectorAll<HTMLButtonElement>('kpzi-dialog > button')].find(
      (x) => x.textContent === name,
    );
    if (!b) throw new Error(`No dialog button ${name}`);
    await this.user.click(b);
  }
}
