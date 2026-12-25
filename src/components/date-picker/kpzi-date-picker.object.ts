import {
  KpziComponentObject,
  pickOne,
  tokenColor,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_DATE_PICKER_TAG } from './index';
import type { KpziDatePicker } from './kpzi-date-picker';

/**
 * Component object for `<kpzi-date-picker>`: queries and actions, no assertions. Find one by its
 * label. Days are named by their full date ("Monday 21 December 2026" in en-GB).
 */
export class KpziDatePickerObject extends KpziComponentObject<KpziDatePicker> {
  static readonly tag = KPZI_DATE_PICKER_TAG;

  static all(root: ParentNode, options: KpziFindOptions = {}): KpziDatePickerObject[] {
    return [...root.querySelectorAll<KpziDatePicker>(KPZI_DATE_PICKER_TAG)].map(
      (host) => new KpziDatePickerObject(host, options.user),
    );
  }

  static get(root: ParentNode, name: string | RegExp, options: KpziFindOptions = {}) {
    return pickOne(
      KpziDatePickerObject.all(root, options),
      (o) => o.label,
      name,
      `<${KPZI_DATE_PICKER_TAG}>`,
    );
  }

  static find(root: ParentNode, name: string | RegExp, options: KpziFindOptions = {}) {
    return waitForObject(() => KpziDatePickerObject.get(root, name, options), options.timeout);
  }

  static of(host: KpziDatePicker, user?: KpziUser): KpziDatePickerObject {
    return new KpziDatePickerObject(host, user);
  }

  // ---- Queries ----

  get input(): HTMLInputElement {
    return this.shadow.querySelector<HTMLInputElement>('.kpzi-date-picker__input')!;
  }

  get toggle(): HTMLButtonElement {
    return this.shadow.querySelector<HTMLButtonElement>('.kpzi-date-picker__toggle')!;
  }

  get label(): string {
    return this.accessibleNameOf(
      this.input,
      this.shadow.querySelector('.kpzi-text-field__label')?.textContent,
    );
  }

  get value(): string {
    return this.host.value;
  }

  /** The text shown in the field. */
  get text(): string {
    return this.input.value;
  }

  get helperText(): string {
    const helper = this.shadow.querySelector<HTMLElement>('.kpzi-text-field__helper');
    return helper && !helper.hidden ? (helper.textContent ?? '') : '';
  }

  get isValid(): boolean {
    return this.host.checkValidity();
  }

  get isInvalidShown(): boolean {
    return this.input.getAttribute('aria-invalid') === 'true';
  }

  /** The toggle's accessible name. */
  get toggleName(): string {
    return this.toggle.getAttribute('aria-label') ?? '';
  }

  get calendar(): HTMLElement | null {
    return this.shadow.querySelector<HTMLElement>('.kpzi-calendar');
  }

  get isOpen(): boolean {
    return this.host.open;
  }

  /** Whether the calendar shows in a modal dialog (`:modal`). */
  get isModal(): boolean {
    return this.shadow.querySelector('kpzi-dialog')?.shadowRoot?.querySelector(':modal') != null;
  }

  get expanded(): string | null {
    return this.toggle.getAttribute('aria-expanded');
  }

  /** The month heading: "December 2026". */
  get monthHeading(): string {
    return this.calendar?.querySelector('.kpzi-calendar__heading')?.textContent ?? '';
  }

  /** The weekday column headers' full names, in column order. */
  get weekdayNames(): string[] {
    return [...(this.calendar?.querySelectorAll<HTMLTableCellElement>('th') ?? [])].map(
      (th) => th.abbr,
    );
  }

  get days(): HTMLButtonElement[] {
    return [...(this.calendar?.querySelectorAll<HTMLButtonElement>('.kpzi-calendar__day') ?? [])];
  }

  day(name: string): HTMLButtonElement {
    const day = this.days.find((d) => d.getAttribute('aria-label') === name);
    if (!day) throw new Error(`<kpzi-date-picker> shows no day "${name}".`);
    return day;
  }

  /** The full name of the day that has keyboard focus, or ''. */
  get focusedDay(): string {
    const focused = this.shadow.activeElement;
    return focused?.classList.contains('kpzi-calendar__day')
      ? (focused.getAttribute('aria-label') ?? '')
      : '';
  }

  /** The full names of the days in the Tab order: there is one roving tab stop. */
  get tabStops(): string[] {
    return this.days.filter((d) => d.tabIndex === 0).map((d) => d.getAttribute('aria-label') ?? '');
  }

  /** The full name of the selected day (aria-selected on its cell), or ''. */
  get selectedDay(): string {
    const cell = this.calendar?.querySelector('[aria-selected="true"]');
    return cell?.querySelector('.kpzi-calendar__day')?.getAttribute('aria-label') ?? '';
  }

  isDayDisabled(name: string): boolean {
    return this.day(name).getAttribute('aria-disabled') === 'true';
  }

  /** The day's inline-start edge offset from the calendar's, in its direction, in px. */
  dayInlineOffset(name: string): number {
    const calendar = this.calendar!.getBoundingClientRect();
    const day = this.day(name).getBoundingClientRect();
    return getComputedStyle(this.host).direction === 'rtl'
      ? calendar.right - day.right
      : day.left - calendar.left;
  }

  get selectedDayBackground(): string {
    const cell = this.calendar?.querySelector('[aria-selected="true"] .kpzi-calendar__day');
    return cell ? getComputedStyle(cell).backgroundColor : '';
  }

  get expectedSelectedDayBackground(): string {
    return tokenColor(this.host, '--kpzi-date-picker-day-selected-background');
  }

  get calendarBackground(): string {
    return this.calendar ? getComputedStyle(this.calendar).backgroundColor : '';
  }

  get expectedCalendarBackground(): string {
    return tokenColor(this.host, '--kpzi-date-picker-calendar-background');
  }

  get toggleHasFocus(): boolean {
    return this.shadow.activeElement === this.toggle;
  }

  // ---- Actions ----

  async open(): Promise<void> {
    await this.user.click(this.toggle);
  }

  /** Replaces the field's text by typing `text` over all of it. */
  async type(text: string): Promise<void> {
    // user-event's `clear` checks `document.activeElement`, which is the host for a focused
    // shadow input, so type over a selection of the whole value instead (as the text field does).
    await this.user.type(this.input, text, {
      initialSelectionStart: 0,
      initialSelectionEnd: this.input.value.length,
    });
  }

  /** Moves focus out of the field (Tab), which commits typed text. */
  async blur(): Promise<void> {
    await this.user.tab();
  }

  async press(key: string): Promise<void> {
    await this.user.keyboard(key);
  }

  async clickDay(name: string): Promise<void> {
    await this.user.click(this.day(name));
  }

  async clickPrevious(): Promise<void> {
    await this.user.click(
      this.calendar!.querySelector<HTMLButtonElement>('.kpzi-calendar__header button')!,
    );
  }

  async clickNext(): Promise<void> {
    const buttons = this.calendar!.querySelectorAll<HTMLButtonElement>(
      '.kpzi-calendar__header button',
    );
    await this.user.click(buttons[buttons.length - 1]);
  }

  async clickDialogButton(name: string): Promise<void> {
    const button = [
      ...this.shadow.querySelectorAll<HTMLButtonElement>('kpzi-dialog > button'),
    ].find((b) => b.textContent === name);
    if (!button) throw new Error(`<kpzi-date-picker> dialog has no "${name}" button.`);
    await this.user.click(button);
  }
}
