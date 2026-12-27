/**
 * Shared form plumbing for KPZI form controls (checkbox, switch, radio, text field, ...).
 *
 * A KPZI form control is a form-associated custom element that wraps a native control in its
 * shadow root, so the browser supplies the semantics, keyboard behaviour and constraint
 * validation. This controller owns the parts every such control repeats:
 *
 * - the disabled state from an ancestor `<fieldset disabled>` (`formDisabledCallback`), combined
 *   with the host's own `disabled` attribute in `isDisabled`;
 * - the submitted value (`setFormValue`);
 * - validity, mirrored from the inner control and anchored on it, plus an app-set `error`
 *   message as `customError`;
 * - the helper and error descriptions: which one shows, `aria-describedby` and `aria-invalid`
 *   on the inner control;
 * - external labels: a `<label for>` in the page names and activates the control (`ExternalLabel`);
 * - re-dispatching the native events that do not cross the shadow boundary (`change`), so
 *   listeners on the host see every `input` and `change` exactly once;
 * - the `form`, `labels`, `validity`, `validationMessage`, `willValidate`, `checkValidity()` and
 *   `reportValidity()` passthroughs;
 * - the once-per-tag warning for `aria-label` on the host.
 *
 * ```ts
 * export class KpziThing extends KpziElement({ props: thingProps, styles }) {
 *   static formAssociated = true;
 *   readonly #form: FormControlController;
 *
 *   constructor() {
 *     super();
 *     const input = document.createElement('input');
 *     // ...build the shadow DOM, including optional helper and error elements...
 *     this.#form = new FormControlController(this, {
 *       internals: this.attachInternals(),
 *       control: input,
 *       helper,
 *       error,
 *       onControlEvent: () => { this.checked = input.checked; },
 *     });
 *     this.updateAll();
 *   }
 *   connectedCallback() { this.#form.connected(); }
 *   formDisabledCallback(disabled: boolean) { this.#form.setFormDisabled(disabled); this.update(); }
 *   protected update() {
 *     input.disabled = this.#form.isDisabled;
 *     // ...write the other props into the inner control first, then:
 *     this.#form.setFormValue(this.checked ? this.value : null);
 *     this.#form.sync({ helper: this.helper, error: this.error });
 *   }
 * }
 * ```
 *
 * The component keeps what differs per control: its props, its default (reset) state,
 * `formResetCallback` and `formStateRestoreCallback`. It calls `sync` after every change that can
 * affect validity, because the inner control's validity is only read then.
 */

import { ExternalLabel } from './external-label';

/** A native control a KPZI form control can wrap. */
export type KpziNativeControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

/** What `ElementInternals.setFormValue` accepts. */
export type KpziFormValue = string | File | FormData | null;

export interface FormControlOptions {
  /** The host's `ElementInternals`, from `attachInternals()`. The host must be `formAssociated`. */
  internals: ElementInternals;
  /** The inner native control: the validity source, validation anchor and description target. */
  control: KpziNativeControl;
  /**
   * Shadow element for the helper text. The controller sets its text, `id` and `hidden`. Create
   * it as a block element (`div`) and do not give it a `display` in CSS, so `hidden` hides it.
   */
  helper?: HTMLElement;
  /** Shadow element for the error text, as `helper`. Shown instead of the helper text. */
  error?: HTMLElement;
  /**
   * The component's own visible label. With it, an external `<label for>` names `labelTarget` (by
   * default the control) together with it. Without it, use `externalLabel` in `onExternalLabel`.
   */
  label?: HTMLElement;
  /** What an external label names, when that is not the control: the fieldset of a range. */
  labelTarget?: HTMLElement;
  /** Called after the text of the external labels changed. */
  onExternalLabel?: () => void;
  /**
   * Called for every native `input` and `change` event on the control, before the host or any
   * listener outside the shadow root sees it. Copy the control's state into the host's props
   * here, so host listeners read the new value.
   */
  onControlEvent?: (event: Event) => void;
}

/** The descriptions to show. Empty strings show nothing. */
export interface FormControlDescriptions {
  /** Helper text, shown while there is no error. */
  helper?: string;
  /** Error text. Non-empty: shown instead of the helper, `aria-invalid="true"`, `customError`. */
  error?: string;
}

const VALIDITY_FLAGS = [
  'valueMissing',
  'typeMismatch',
  'patternMismatch',
  'tooLong',
  'tooShort',
  'rangeUnderflow',
  'rangeOverflow',
  'stepMismatch',
  'badInput',
] as const satisfies readonly (keyof ValidityStateFlags)[];

/** The native events a form control forwards. `input` is composed; `change` is not. */
const CONTROL_EVENTS = ['input', 'change'] as const;

// One warning per tag per page, not per instance.
const warnedTags = new Set<string>();

/**
 * Warns once per tag that `aria-label` on the host is ignored. KPZI controls take their
 * accessible name from visible text or a `label` attribute on the inner control; ARIA on the
 * host is not forwarded into the shadow root.
 */
export function warnHostAriaLabel(host: HTMLElement): void {
  const tag = host.localName;
  if (warnedTags.has(tag) || !host.hasAttribute('aria-label')) return;
  warnedTags.add(tag);
  console.warn(
    `<${tag}>: \`aria-label\` on the host is not forwarded to the inner control. Use the \`label\` attribute instead.`,
    host,
  );
}

/** Reflects a form ID without coercing an object into an invalid attribute. */
export function setFormAttribute(host: HTMLElement, id: unknown): void {
  if (id == null || id === '') {
    host.removeAttribute('form');
  } else if (typeof id === 'string') {
    host.setAttribute('form', id);
  } else if (import.meta.env.DEV) {
    console.warn(`<${host.localName}>: \`form\` must be a form ID string.`, host);
  }
}

/**
 * Submits `form` for a form-associated host that acts as a submit button. Only a native button can
 * be a submitter (`new FormData(form, event.submitter)` throws for anything else, and React form
 * actions call it), so a hidden one stands in for the host while the form submits.
 *
 * The host contributes `name` and `value` itself, so they are in a plain `new FormData(form)` too.
 * The stand-in therefore has no `name` attribute, which would add them twice, only the property.
 */
export function submitForm(
  form: HTMLFormElement,
  internals: ElementInternals,
  { name, value }: { name: string; value: string },
): void {
  const submitter = document.createElement('button');
  submitter.type = 'submit';
  submitter.hidden = true;
  submitter.value = value;
  Object.defineProperty(submitter, 'name', { value: name });
  if (name) internals.setFormValue(value);
  form.append(submitter);
  try {
    form.requestSubmit(submitter);
  } finally {
    submitter.remove();
    internals.setFormValue(null);
  }
}

/** How many single-line fields a KPZI element is, for the "one field submits by itself" rule. */
const KPZI_FIELDS: Readonly<Record<string, number>> = {
  'kpzi-text-field': 1,
  'kpzi-search': 1,
  'kpzi-autocomplete': 1,
  'kpzi-date-picker': 1,
  'kpzi-date-range-picker': 2,
  'kpzi-time-picker': 1,
};

/** The native input types that count for that rule (HTML: "blocks implicit submission"). */
const NATIVE_FIELDS =
  'text search tel url email password date month week time datetime-local number'.split(' ');

/**
 * Implicit submission, as the browser does it for a native control: activates the form's first
 * submit button, native or KPZI, so a disabled or loading one blocks it. Without a submit button,
 * submits only a form with at most one single-line field.
 */
export function submitImplicitly(form: HTMLFormElement): void {
  const root = form.getRootNode();
  if (!(root instanceof Document || root instanceof ShadowRoot)) return;

  // Image inputs are submit buttons but are absent from form.elements.
  const buttons = root.querySelectorAll<HTMLElement>(
    'button, input[type="submit"], input[type="image"], kpzi-button[type="submit"], kpzi-icon-button[type="submit"]',
  );
  const submitter = [...buttons].find((button) => {
    if (button instanceof HTMLButtonElement)
      return button.type === 'submit' && button.form === form;
    if (!('form' in button) || button.form !== form) return false;
    return !button.getAttribute('href');
  });
  if (submitter) {
    submitter.click();
    return;
  }

  let fields = 0;
  for (const element of form.elements) {
    if (element instanceof HTMLInputElement) fields += Number(NATIVE_FIELDS.includes(element.type));
    else fields += KPZI_FIELDS[element.localName] ?? 0;
  }
  if (fields <= 1) form.requestSubmit();
}

/**
 * Makes Enter in an inner control submit the host's form implicitly. The inner control has no form
 * owner of its own (it sits in a shadow root), so the browser does not.
 *
 * `isBlocked` is asked before any other listener on the control runs: return true while Enter
 * belongs to something else, such as an open popup.
 */
export function submitOnEnter(
  control: HTMLInputElement,
  form: () => HTMLFormElement | null,
  isBlocked: () => boolean = () => false,
): void {
  control.addEventListener(
    'keydown',
    (event) => {
      if (event.key !== 'Enter' || event.isComposing || event.repeat || isBlocked()) return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      // Let the whole key event finish, so the component or the app can cancel the default action.
      setTimeout(() => {
        if (event.defaultPrevented || !control.isConnected || control.disabled) return;
        const owner = form();
        if (owner) submitImplicitly(owner);
      });
    },
    { capture: true },
  );
}

let descriptionIds = 0;

export class FormControlController {
  readonly host: HTMLElement;
  readonly internals: ElementInternals;
  readonly control: KpziNativeControl;
  readonly #helper: HTMLElement | undefined;
  readonly #error: HTMLElement | undefined;
  readonly #onControlEvent: ((event: Event) => void) | undefined;
  readonly #label: ExternalLabel;
  #formDisabled = false;

  constructor(host: HTMLElement, options: FormControlOptions) {
    this.host = host;
    this.internals = options.internals;
    this.control = options.control;
    this.#helper = options.helper;
    this.#error = options.error;
    this.#onControlEvent = options.onControlEvent;

    const { control } = options;
    // As native: a label click toggles a checkbox and focuses any other control.
    const toggles = control instanceof HTMLInputElement && control.type === 'checkbox';
    this.#label = new ExternalLabel(host, {
      internals: options.internals,
      target: options.label && (options.labelTarget ?? control),
      own: options.label,
      takesClick: toggles,
      activate: () => (toggles ? control.click() : control.focus()),
      onChange: options.onExternalLabel,
    });

    const id = ++descriptionIds;
    for (const [element, role] of [
      [this.#helper, 'helper'],
      [this.#error, 'error'],
    ] as const) {
      if (!element) continue;
      element.id = `kpzi-${role}-${id}`;
      element.hidden = true;
    }

    for (const type of CONTROL_EVENTS) this.control.addEventListener(type, this.#onEvent);
  }

  // ---- Disabled ----

  /**
   * The disabled state the platform last reported through `formDisabledCallback`: true for a
   * disabled ancestor `<fieldset>` and also for the host's own `disabled` attribute.
   */
  get formDisabled(): boolean {
    return this.#formDisabled;
  }

  /**
   * The host's own `disabled` attribute, or a disabled ancestor fieldset. Reads the attribute
   * directly too, because `attributeChangedCallback` runs before `formDisabledCallback`.
   */
  get isDisabled(): boolean {
    return this.host.hasAttribute('disabled') || this.#formDisabled;
  }

  /** Call from the host's `formDisabledCallback`, then re-render. */
  setFormDisabled(disabled: boolean): void {
    this.#formDisabled = disabled;
  }

  // ---- Value and validity ----

  /**
   * The value submitted with the form under the host's `name`. `null` submits nothing (an
   * unchecked checkbox). `state` is what `formStateRestoreCallback` receives back.
   */
  setFormValue(value: KpziFormValue, state?: KpziFormValue): void {
    if (state === undefined) this.internals.setFormValue(value);
    else this.internals.setFormValue(value, state);
  }

  /**
   * Shows the error or the helper text, wires `aria-describedby` and `aria-invalid` on the
   * control, and mirrors its validity to the host. Call it at the end of every render, after
   * the control has the current props (`required`, `checked`, `value`, `disabled`).
   *
   * Native constraint errors are mirrored to the host's validity but never shown or marked
   * invalid: `aria-invalid` stays "false" until the app sets `error` (#80, decided).
   */
  sync(descriptions: FormControlDescriptions = {}): void {
    const error = descriptions.error ?? '';
    const helper = descriptions.helper ?? '';
    const shown = error && this.#error ? this.#error : helper && this.#helper ? this.#helper : null;

    if (this.#error) {
      this.#error.textContent = error;
      this.#error.hidden = shown !== this.#error;
    }
    if (this.#helper) {
      this.#helper.textContent = helper;
      this.#helper.hidden = shown !== this.#helper;
    }

    if (shown) this.control.setAttribute('aria-describedby', shown.id);
    else this.control.removeAttribute('aria-describedby');

    // "false" rather than absent: Chromium exposes a failed native constraint on some controls
    // (a required <select>) as invalid when the attribute is missing, and other engines may too.
    this.control.setAttribute('aria-invalid', error ? 'true' : 'false');

    this.#syncValidity(error);
    this.#label.sync();
  }

  #syncValidity(error: string): void {
    const control = this.control;
    const flags: ValidityStateFlags = {};
    // A control barred from validation (disabled, readonly) has no message for its flags, and
    // the host is barred too, so it is valid apart from an app-set error.
    if (control.willValidate) {
      for (const flag of VALIDITY_FLAGS) if (control.validity[flag]) flags[flag] = true;
    }
    if (error) flags.customError = true;

    if (Object.keys(flags).length === 0) {
      this.internals.setValidity({});
      return;
    }
    this.internals.setValidity(flags, error || control.validationMessage, control);
  }

  // ---- Passthroughs ----

  /** The form owner, as for native controls. */
  get form(): HTMLFormElement | null {
    return this.internals.form;
  }

  /** The `<label>` elements associated with the host (`<label for>` or a wrapping label). */
  get labels(): NodeList {
    return this.internals.labels;
  }

  /** The text of the external labels, empty when there is none. */
  get externalLabel(): string {
    return this.#label.text;
  }

  get validity(): ValidityState {
    return this.internals.validity;
  }

  get validationMessage(): string {
    return this.internals.validationMessage;
  }

  get willValidate(): boolean {
    return this.internals.willValidate;
  }

  checkValidity(): boolean {
    return this.internals.checkValidity();
  }

  /** Checks validity and, when invalid, shows the browser's message on the inner control. */
  reportValidity(): boolean {
    return this.internals.reportValidity();
  }

  // ---- Lifecycle ----

  /** Call from the host's `connectedCallback`. */
  connected(): void {
    warnHostAriaLabel(this.host);
    this.#label.connected();
  }

  // ---- Events ----

  /** Makes Enter in `control` submit the form, as in a native one. See `submitOnEnter`. */
  submitOnEnter(control: HTMLInputElement, isBlocked?: () => boolean): void {
    submitOnEnter(control, () => this.form, isBlocked);
  }

  #onEvent = (event: Event): void => {
    this.#onControlEvent?.(event);
    // Composed events (`input`) already reach the host, retargeted: forwarding them would
    // deliver them twice. Non-composed ones (`change`) stop at the shadow root, so the host
    // dispatches its own copy.
    if (event.composed) return;
    this.host.dispatchEvent(
      new Event(event.type, { bubbles: true, composed: true, cancelable: event.cancelable }),
    );
  };
}
