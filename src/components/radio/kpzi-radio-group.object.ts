import {
  KpziComponentObject,
  normaliseText,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_RADIO_GROUP_TAG } from './index';
import type { KpziRadio } from './kpzi-radio';
import type { KpziRadioGroup } from './kpzi-radio-group';
import { KpziRadioObject } from './kpzi-radio.object';

/** The arrow keys a radio group handles. */
export type KpziArrowKey = 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight';

/**
 * Component object for `<kpzi-radio-group>` (see `src/testing/kpzi-component-object.ts` and
 * `.agents/skills/interaction-testing/SKILL.md`). Queries and actions only; no assertions.
 *
 * The group is found by its accessible name (the `label`, rendered as the legend) and gives
 * access to its radios as `KpziRadioObject`s:
 *
 * ```ts
 * const size = KpziRadioGroupObject.get(canvasElement, 'Size', { user: userEvent });
 * await size.radio('Small').click();
 * await size.press('ArrowDown');
 * await expect(size.value).toBe('m');
 * await expect(size.focusedRadio?.accessibleName).toBe('Medium');
 * ```
 */
export class KpziRadioGroupObject extends KpziComponentObject<KpziRadioGroup> {
  static readonly tag = KPZI_RADIO_GROUP_TAG;

  // ---- Finders ----

  /** Every `<kpzi-radio-group>` inside `root`, in document order. */
  static all(root: ParentNode, options: KpziFindOptions = {}): KpziRadioGroupObject[] {
    return [...root.querySelectorAll<KpziRadioGroup>(KPZI_RADIO_GROUP_TAG)].map(
      (host) => new KpziRadioGroupObject(host, options.user),
    );
  }

  /**
   * The one `<kpzi-radio-group>` in `root` whose accessible name (legend) matches `name`. Throws,
   * listing the names found, when there is not exactly one.
   */
  static get(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziRadioGroupObject {
    return pickOne(
      KpziRadioGroupObject.all(root, options),
      (o) => o.accessibleName,
      name,
      `<${KPZI_RADIO_GROUP_TAG}>`,
    );
  }

  /** Like `get`, but waits for the element to appear. */
  static find(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziRadioGroupObject> {
    return waitForObject(() => KpziRadioGroupObject.get(root, name, options), options.timeout);
  }

  /** Wraps an existing host element. */
  static of(host: KpziRadioGroup, user?: KpziUser): KpziRadioGroupObject {
    return new KpziRadioGroupObject(host, user);
  }

  // ---- Queries ----

  /** The inner `<fieldset role="radiogroup">`. */
  get fieldset(): HTMLFieldSetElement {
    const fieldset = this.shadow.querySelector('fieldset');
    if (!fieldset) throw new Error('<kpzi-radio-group> rendered no fieldset.');
    return fieldset;
  }

  /** The legend text. */
  get label(): string {
    return normaliseText(this.fieldset.querySelector('legend')?.textContent);
  }

  /** Accessible name: the legend the radiogroup is labelled by. */
  get accessibleName(): string {
    const ids = this.fieldset.getAttribute('aria-labelledby')?.split(/\s+/) ?? [];
    return normaliseText(
      ids.map((id) => this.shadow.getElementById(id)?.textContent ?? '').join(' '),
    );
  }

  /** The role exposed to assistive technology. */
  get role(): string | null {
    return this.fieldset.getAttribute('role');
  }

  /** The group's radios, in order. */
  get radios(): KpziRadioObject[] {
    return (this.host.radios as KpziRadio[]).map((host) => KpziRadioObject.of(host, this.user));
  }

  /** The radio whose accessible name matches `name`. Throws when there is not exactly one. */
  radio(name: string | RegExp): KpziRadioObject {
    return pickOne(this.radios, (o) => o.accessibleName, name, 'radio');
  }

  /** The selected value (the host's `value`); empty when none is selected. */
  get value(): string {
    return this.host.value;
  }

  /** The selected radio, if any. */
  get checkedRadio(): KpziRadioObject | undefined {
    return this.radios.find((radio) => radio.isChecked);
  }

  /** The radio that has keyboard focus, if any. */
  get focusedRadio(): KpziRadioObject | undefined {
    return this.radios.find((radio) => radio.isFocused);
  }

  /** The radios in the Tab order. Roving tabindex: at most one. */
  get tabStops(): KpziRadioObject[] {
    return this.radios.filter((radio) => radio.isTabbable);
  }

  /** The text the group is described by (`aria-describedby`): helper or error text. */
  get description(): string {
    const ids = this.fieldset.getAttribute('aria-describedby')?.split(/\s+/) ?? [];
    return normaliseText(
      ids.map((id) => this.shadow.getElementById(id)?.textContent ?? '').join(' '),
    );
  }

  /** Disabled by its own `disabled` attribute or a disabled ancestor `<fieldset>`. */
  get isDisabled(): boolean {
    return this.fieldset.disabled;
  }

  /** `aria-required` on the radiogroup. */
  get isRequired(): boolean {
    return this.fieldset.getAttribute('aria-required') === 'true';
  }

  /** Marked invalid to assistive technology (`aria-invalid="true"`, from an `error`). */
  get isInvalid(): boolean {
    return this.fieldset.getAttribute('aria-invalid') === 'true';
  }

  /** `vertical` or `horizontal`, as rendered. */
  get orientation(): string {
    return this.fieldset.classList.contains('kpzi-radio-group--horizontal')
      ? 'horizontal'
      : 'vertical';
  }

  /** The host's validity, as the form sees it. */
  get validity(): ValidityState {
    return this.host.validity;
  }

  get validationMessage(): string {
    return this.host.validationMessage;
  }

  /** The form owner. */
  get form(): HTMLFormElement | null {
    return this.host.form;
  }

  // ---- Actions ----

  /** Moves keyboard focus into the group, as Tab would: to its one Tab stop. */
  focus(): Promise<void> {
    this.host.focus();
    return Promise.resolve();
  }

  /** Presses a key on whatever has focus (focus a radio first). */
  async press(key: KpziArrowKey | ' ' | 'Home' | 'End'): Promise<void> {
    await this.user.keyboard(key === ' ' ? ' ' : `{${key}}`);
  }
}
