import {
  KpziComponentObject,
  normaliseText,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_SEGMENTED_BUTTON_TAG, KPZI_SEGMENT_TAG } from './index';
import type { KpziSegmentedButton } from './kpzi-segmented-button';

/** One segment as the user and assistive technology meet it: its native input. */
export interface KpziSegmentView {
  readonly value: string;
  /** The input's accessible name. */
  readonly name: string;
  readonly role: 'radio' | 'checkbox';
  readonly checked: boolean;
  readonly disabled: boolean;
  readonly tabbable: boolean;
  readonly focused: boolean;
  /** `aria-posinset` / `aria-setsize`, or 0 when absent. */
  readonly position: number;
  readonly size: number;
  /** The check icon is drawn (only while checked). */
  readonly checkShown: boolean;
  /** The leading icon is drawn. */
  readonly iconShown: boolean;
  /** ARIA state attributes on the segment's label row: there should be none. */
  readonly rowAriaAttributes: string[];
}

/**
 * Component object for `<kpzi-segmented-button>`: find it by its legend, act on segments by their
 * visible label, and read state from the native inputs.
 */
export class KpziSegmentedButtonObject extends KpziComponentObject<KpziSegmentedButton> {
  static readonly tag = KPZI_SEGMENTED_BUTTON_TAG;

  static all(root: ParentNode, options: KpziFindOptions = {}): KpziSegmentedButtonObject[] {
    return [...root.querySelectorAll<KpziSegmentedButton>(KPZI_SEGMENTED_BUTTON_TAG)].map(
      (host) => new KpziSegmentedButtonObject(host, options.user),
    );
  }

  static get(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziSegmentedButtonObject {
    return pickOne(
      KpziSegmentedButtonObject.all(root, options),
      (o) => o.accessibleName,
      name,
      `<${KPZI_SEGMENTED_BUTTON_TAG}>`,
    );
  }

  static find(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziSegmentedButtonObject> {
    return waitForObject(() => KpziSegmentedButtonObject.get(root, name, options), options.timeout);
  }

  static of(host: KpziSegmentedButton, user?: KpziUser): KpziSegmentedButtonObject {
    return new KpziSegmentedButtonObject(host, user);
  }

  get #fieldset(): HTMLFieldSetElement {
    const fieldset = this.shadow.querySelector('fieldset');
    if (!fieldset) throw new Error('<kpzi-segmented-button> rendered no fieldset.');
    return fieldset;
  }

  #elements(): HTMLElement[] {
    return [...this.host.querySelectorAll<HTMLElement>(KPZI_SEGMENT_TAG)];
  }

  #input(segment: HTMLElement): HTMLInputElement {
    const input = segment.shadowRoot?.querySelector('input');
    if (!input) throw new Error('<kpzi-segment> rendered no input.');
    return input;
  }

  #segment(name: string): HTMLElement {
    const segment = this.#elements().find((item) => this.#input(item).ariaLabel === name);
    if (!segment) throw new Error(`No segment named "${name}".`);
    return segment;
  }

  /** The group's name: its legend, which `aria-labelledby` points at. */
  get accessibleName(): string {
    const id = this.#fieldset.getAttribute('aria-labelledby');
    return normaliseText(id ? this.shadow.getElementById(id)?.textContent : '');
  }
  /** `radiogroup` for single-select, `group` (a fieldset) for multiple. */
  get role(): string {
    return this.#fieldset.getAttribute('role') ?? 'group';
  }
  /** Whether the fieldset carries its own aria-label (it shouldn't: the legend names it). */
  get hasAriaLabel(): boolean {
    return this.#fieldset.hasAttribute('aria-label');
  }
  get legendVisible(): boolean {
    const legend = this.shadow.querySelector('legend');
    return Boolean(legend && legend.getBoundingClientRect().width > 1);
  }
  get value(): string {
    return this.host.value;
  }
  get segments(): KpziSegmentView[] {
    return this.#elements().map((segment) => {
      const input = this.#input(segment);
      const row = segment.shadowRoot!.querySelector('.kpzi-segmented-button__segment')!;
      const shown = (selector: string) => {
        const element = row.querySelector(selector);
        return Boolean(element && getComputedStyle(element).display !== 'none');
      };
      return {
        value: segment.getAttribute('value') || 'on',
        name: input.ariaLabel ?? '',
        role: input.type === 'checkbox' ? 'checkbox' : 'radio',
        checked: input.checked,
        disabled: input.disabled,
        tabbable: input.tabIndex >= 0 && !input.disabled,
        focused: segment.shadowRoot!.activeElement === input,
        position: Number(input.getAttribute('aria-posinset') ?? 0),
        size: Number(input.getAttribute('aria-setsize') ?? 0),
        checkShown: shown('.kpzi-segmented-button__check'),
        iconShown: shown('.kpzi-segmented-button__icon'),
        rowAriaAttributes: row.getAttributeNames().filter((name) => name.startsWith('aria-')),
      };
    });
  }
  segment(name: string): KpziSegmentView {
    const view = this.segments.find((item) => item.name === name);
    if (!view) throw new Error(`No segment named "${name}".`);
    return view;
  }
  /** Names of the checked segments. */
  get checkedNames(): string[] {
    return this.segments.filter((item) => item.checked).map((item) => item.name);
  }
  get focusedName(): string | undefined {
    return this.segments.find((item) => item.focused)?.name;
  }
  get validity(): ValidityState {
    return this.host.validity;
  }
  /** The entries the group contributes to its form. */
  formEntries(): [string, string][] {
    const form = this.host.form;
    if (!form) return [];
    return [...new FormData(form).entries()]
      .filter(([key]) => key === this.host.name)
      .map(([key, value]) => [key, typeof value === 'string' ? value : value.name]);
  }

  protected override get focusTarget(): Element {
    const segments = this.#elements();
    const stop = segments.find((item) => this.#input(item).tabIndex >= 0) ?? segments[0];
    return stop ? this.#input(stop) : this.host;
  }

  /** Moves keyboard focus into the group, as Tab would: to its (first) Tab stop. */
  focus(): Promise<void> {
    (this.focusTarget as HTMLElement).focus();
    return Promise.resolve();
  }
  async click(name: string): Promise<void> {
    await this.user.click(this.#input(this.#segment(name)));
  }
  async press(key: string): Promise<void> {
    await this.user.keyboard(key);
  }
  /** Focuses the segment named `name`, as Tab does in `multiple` mode, where each is a stop. */
  focusSegment(name: string): Promise<void> {
    this.#input(this.#segment(name)).focus();
    return Promise.resolve();
  }
  resetForm(): void {
    this.host.form?.reset();
  }
  /** Sets the selection from code, as an app does. */
  setValue(value: string): void {
    this.host.value = value;
  }
}
