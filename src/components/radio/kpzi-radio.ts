import { ExternalLabel, KpziElement, bool, str, submitOnEnter } from '../../core';
import { radioHostStyles, radioStyles } from './kpzi-radio.css';
import {
  KPZI_RADIO_DEFAULT_VALUE,
  KPZI_RADIO_GROUP_TAG,
  applyGroupState,
  radioChanged,
  radioControl,
  selectByUser,
} from './radio-internals';
import type { KpziRadioGroup } from './kpzi-radio-group';
import type { RadioGroupLink, RadioGroupState, RadioLink } from './radio-internals';

/**
 * The public attribute/property API of `<kpzi-radio>`. Each key is a reflecting property; its
 * attribute is the kebab-case form. The React adapter props and the JSX attribute types are
 * derived from this object, so add or change props here only.
 */
export const radioProps = {
  /**
   * The value the group submits, and reports as its `value`, while this radio is selected.
   * Default `on`. Keep it unique within the group.
   */
  value: str(KPZI_RADIO_DEFAULT_VALUE),
  /**
   * Selected. Reflects: the group keeps it in step with its `value`, so exactly one radio in a
   * group is checked at most. Setting it to true from code selects this radio in its group
   * (without events); prefer setting the group's `value`.
   */
  checked: bool(),
  /** Disables this radio only. Arrow keys skip it. A disabled group disables every radio. */
  disabled: bool(),
};

/** The state of a radio that is not in a group: tabbable, enabled, alone. */
const STANDALONE: RadioGroupState = {
  checked: false,
  groupDisabled: false,
  tabbable: true,
  invalid: false,
  position: 0,
  size: 0,
};

/**
 * `<kpzi-radio>`: one option of a `<kpzi-radio-group>`. Not form-associated: the group owns the
 * selection, keyboard navigation and form value. Use it only inside a `<kpzi-radio-group>`.
 *
 * It renders a native `<input type="radio">` in its shadow root, so the browser supplies the
 * radio role, checked state, label association and Space key. Native radios in separate shadow
 * roots do not group, so the group sets the checked state, the roving tabindex,
 * `aria-posinset` / `aria-setsize` and the disabled and invalid states on the inner input.
 * Visuals come from the HTML/CSS layer (`radio.css`), the same `.kpzi-radio` markup as plain HTML.
 *
 * @slot - Visible label text. Provides the accessible name.
 * @csspart container - The inner `<label class="kpzi-radio">` row.
 * @csspart input - The inner native `<input type="radio">` (the circle).
 * @csspart label - Wrapper around the default slot.
 */
export class KpziRadio
  extends KpziElement({
    props: radioProps,
    styles: [radioStyles, radioHostStyles],
    shadow: { mode: 'open', delegatesFocus: true },
  })
  implements RadioLink
{
  /**
   * Form-associated as a native radio is, so a `<label for>` in the page can point at one radio.
   * The group submits the value; a radio submits nothing itself.
   */
  static formAssociated = true;

  readonly #internals: ElementInternals;
  readonly #externalLabel: ExternalLabel;
  readonly #input: HTMLInputElement;
  #group: (HTMLElement & RadioGroupLink) | null = null;
  #state: RadioGroupState = STANDALONE;
  /** True while the group writes `checked`, so the change is not reported back to it. */
  #applying = false;

  constructor() {
    super();

    const row = document.createElement('label');
    row.className = 'kpzi-radio';
    row.setAttribute('part', 'container');

    const input = document.createElement('input');
    input.type = 'radio';
    input.className = 'kpzi-radio__input';
    input.setAttribute('part', 'input');

    const text = document.createElement('span');
    text.className = 'kpzi-radio__label';
    text.setAttribute('part', 'label');
    text.append(document.createElement('slot'));

    row.append(input, text);
    this.renderRoot.append(row);
    this.#input = input;

    // The inner radio is alone in its shadow root. Its native `input` (composed) and `change`
    // events stop here; the group decides and fires its own `input` and `change` from its host.
    input.addEventListener('input', (event) => {
      event.stopPropagation();
      if (this.#group) this.#group[selectByUser](this);
      else this.checked = true;
    });
    input.addEventListener('change', (event) => event.stopPropagation());

    this.#internals = this.attachInternals();
    this.#externalLabel = new ExternalLabel(this, {
      internals: this.#internals,
      target: input,
      own: text,
      takesClick: true,
      activate: () => input.click(),
    });
    // The group can name another form with its `form` attribute.
    submitOnEnter(input, () => (this.#group as KpziRadioGroup | null)?.form ?? this.form);

    this.updateAll();
  }

  // ---- Form-associated, as a native radio: the group holds the value and the validity ----

  /** The form owner, as for native controls. */
  get form(): HTMLFormElement | null {
    return this.#internals.form;
  }

  /** `<label>` elements associated with this radio. They name it too. */
  get labels(): NodeList {
    return this.#internals.labels;
  }

  get validity(): ValidityState {
    return this.#internals.validity;
  }

  get validationMessage(): string {
    return this.#internals.validationMessage;
  }

  get willValidate(): boolean {
    return this.#internals.willValidate;
  }

  checkValidity(): boolean {
    return this.#internals.checkValidity();
  }

  reportValidity(): boolean {
    return this.#internals.reportValidity();
  }

  // ---- Lifecycle ----

  connectedCallback(): void {
    this.#externalLabel.connected();
    this.#group = this.closest<HTMLElement>(KPZI_RADIO_GROUP_TAG) as
      (HTMLElement & RadioGroupLink) | null;
    // The group may not be upgraded yet; it reads its radios when it connects.
    if (this.#group && radioChanged in this.#group) this.#group[radioChanged](this, 'connected');
  }

  disconnectedCallback(): void {
    const group = this.#group;
    this.#group = null;
    this.#state = STANDALONE;
    if (group && radioChanged in group) group[radioChanged](this, 'disconnected');
    this.update();
  }

  // ---- Group protocol ----

  [applyGroupState](state: RadioGroupState): void {
    this.#state = state;
    this.#applying = true;
    try {
      this.checked = state.checked;
    } finally {
      this.#applying = false;
    }
    this.update();
  }

  get [radioControl](): HTMLInputElement {
    return this.#input;
  }

  // ---- Internals ----

  /** Writes the current state into the inner input and reports code changes to the group. */
  protected override update(changed?: ReadonlySet<keyof typeof radioProps>): void {
    const input = this.#input;
    const state = this.#state;
    input.checked = this.checked;
    input.disabled = this.disabled || state.groupDisabled;
    input.tabIndex = state.tabbable ? 0 : -1;

    input.setAttribute('aria-invalid', state.invalid ? 'true' : 'false');

    // Each inner radio is alone in its shadow root, so the browser would announce "1 of 1".
    if (state.size > 0) {
      input.setAttribute('aria-posinset', String(state.position));
      input.setAttribute('aria-setsize', String(state.size));
    } else {
      input.removeAttribute('aria-posinset');
      input.removeAttribute('aria-setsize');
    }

    const group = this.#group;
    if (!changed || this.#applying || !group || !(radioChanged in group)) return;
    if (changed.has('checked')) group[radioChanged](this, 'checked');
    else group[radioChanged](this, 'other');
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-radio': KpziRadio;
  }
}
