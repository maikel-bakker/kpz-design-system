import {
  KpziElement,
  TRIGGER_EXPANDED_VALUES,
  TRIGGER_POPUP_VALUES,
  bool,
  oneOf,
  setFormAttribute,
  str,
  syncNativeTriggerState,
} from '../../core';
import { syncActionControl } from '../../core/action-control';
import { BUTTON_SIZES, BUTTON_VARIANTS, buttonHostStyles, buttonStyles } from './kpzi-button.css';

export type KpziButtonVariant = (typeof BUTTON_VARIANTS)[number];
export type KpziButtonSize = (typeof BUTTON_SIZES)[number];
export type KpziButtonType = 'button' | 'submit' | 'reset';

const BUTTON_TYPES: readonly KpziButtonType[] = ['button', 'submit', 'reset'];

/**
 * Default action weight. `secondary` so that an unconfigured button never creates an
 * accidental primary action (foundations: one primary per meaningful context). Confirmed.
 */
export const KPZI_BUTTON_DEFAULT_VARIANT: KpziButtonVariant = 'secondary';
export const KPZI_BUTTON_DEFAULT_SIZE: KpziButtonSize = 'md';
export const KPZI_BUTTON_DEFAULT_TYPE: KpziButtonType = 'button';
/**
 * Text announced through the polite live region when `loading` becomes true. English
 * fallback only: consumers must localise it with the `loading-label` attribute.
 */
export const KPZI_BUTTON_DEFAULT_LOADING_LABEL = 'Loading';

/**
 * The public attribute/property API of `<kpzi-button>`. Each key is a reflecting property; its
 * attribute is the kebab-case form (`fullWidth` -> `full-width`). The React adapter props and the
 * JSX attribute types are derived from this object, so add or change props here only.
 */
export const buttonProps = {
  /** Expanded state of a controlled popup; omit when there is no popup. */
  expanded: oneOf(TRIGGER_EXPANDED_VALUES, ''),
  /** Type of popup opened by this button; omit when there is no popup. */
  haspopup: oneOf(TRIGGER_POPUP_VALUES, ''),
  /**
   * Action weight (`primary`, `secondary`, `tertiary`), or `danger` for the confirming action of
   * a destructive choice. Invalid values fall back to `secondary`.
   */
  variant: oneOf(BUTTON_VARIANTS, KPZI_BUTTON_DEFAULT_VARIANT),
  /** Default `md`. Invalid values fall back to `md`. */
  size: oneOf(BUTTON_SIZES, KPZI_BUTTON_DEFAULT_SIZE),
  /** Navigate to a destination using a native link when this is set. */
  href: str(),
  /** Form behaviour. Default `button`. */
  type: oneOf(BUTTON_TYPES, KPZI_BUTTON_DEFAULT_TYPE),
  /** Disables the button. Prefer an enabled action that explains what is missing. */
  disabled: bool(),
  /** Busy: stays focusable, activation suppressed, spinner shown, `loading-label` announced. */
  loading: bool(),
  /** Stretch to the container width. Attribute `full-width`. */
  fullWidth: bool(),
  /**
   * Accessible-name override, applied as the inner button's `aria-label`. Prefer visible slotted
   * text; when used, start with the visible text (WCAG 2.5.3 Label in Name).
   */
  label: str(),
  /** Attribute `loading-label`: localised text announced when loading starts. Default "Loading". */
  loadingLabel: str(KPZI_BUTTON_DEFAULT_LOADING_LABEL),
  /** Submitted with `value` only when this button submits the form. */
  name: str(),
  /** Submitted with `name` only when this button submits the form. */
  value: str(),
};

// One warning per page, not per instance.
let warnedHostAriaLabel = false;

/**
 * `<kpzi-button>`: a form-associated action button wrapping a native `<button>`.
 *
 * Visuals come from the HTML/CSS layer (`button.css`): the inner button carries the same
 * `.kpzi-button` classes as a plain-HTML button and the shadow root adopts that stylesheet. This
 * class adds behaviour only.
 *
 * The shadow root also holds a visually hidden `role="status"` live region, outside the inner
 * button so it never contributes to the button's accessible name. It exists from construction
 * so its later text changes are announced. Not a part: it is not meant to be styled.
 *
 * @slot - Button label (text). Provides the accessible name unless `label` is set.
 * @slot leading - Optional decorative icon before the label.
 * @slot trailing - Optional decorative icon after the label.
 * @attr label - Accessible-name override, applied as the inner button's `aria-label`.
 * @attr loading-label - Text announced politely when `loading` becomes true. Default "Loading".
 * @csspart button - The native `<button>` or `<a>`.
 * @csspart label - Wrapper around the default slot.
 * @csspart spinner - Loading indicator (decorative, `aria-hidden`).
 * @fires click - Native click, bubbles from the host. Suppressed while disabled or loading.
 */
export class KpziButton extends KpziElement({
  props: buttonProps,
  styles: [buttonStyles, buttonHostStyles],
  shadow: { mode: 'open', delegatesFocus: true },
}) {
  static formAssociated = true;

  readonly #internals: ElementInternals;
  #button: HTMLButtonElement | HTMLAnchorElement;
  readonly #status: HTMLSpanElement;
  #formDisabled = false;

  constructor() {
    super();
    this.#internals = this.attachInternals();

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'kpzi-button';
    button.setAttribute('part', 'button');

    const label = document.createElement('span');
    label.className = 'kpzi-button__label';
    label.setAttribute('part', 'label');
    label.append(document.createElement('slot'));

    const spinner = document.createElement('span');
    spinner.className = 'kpzi-button__spinner';
    spinner.setAttribute('part', 'spinner');
    spinner.setAttribute('aria-hidden', 'true');

    button.append(this.#iconSlot('leading'), label, this.#iconSlot('trailing'), spinner);

    // Polite live region for the loading announcement. A sibling of the inner button (not a
    // descendant) so its text is never part of the button's accessible name.
    const status = document.createElement('span');
    status.className = 'status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    status.setAttribute('aria-atomic', 'true');

    this.renderRoot.append(button, status);
    this.#button = button;
    this.#status = status;

    // Capture on the host runs before any host or ancestor bubble listener, so disabled
    // and loading buttons never deliver a click to consumers.
    this.addEventListener('click', this.#onClickCapture, { capture: true });
    this.addEventListener('click', this.#onClick);

    this.updateAll();
  }

  #iconSlot(name: 'leading' | 'trailing'): HTMLElement {
    const wrapper = document.createElement('span');
    wrapper.className = 'kpzi-button__icon';
    wrapper.setAttribute('aria-hidden', 'true');
    wrapper.hidden = true;
    const slot = document.createElement('slot');
    slot.name = name;
    slot.addEventListener('slotchange', () => {
      wrapper.hidden = slot.assignedElements().length === 0;
    });
    wrapper.append(slot);
    return wrapper;
  }

  // ---- Properties ----
  // Schema props (variant, size, type, disabled, loading, fullWidth, label, loadingLabel, name,
  // value) are generated from `buttonProps` by KpziElement.

  /** The form owner, as for native buttons. */
  get form(): HTMLFormElement | null {
    return this.#internals.form;
  }

  /**
   * Sets the `form` attribute (the id of the form to join from outside it); empty, `null` or
   * `undefined` removes it. A native button's `form` is read-only, but React 19 passes `form` to a
   * custom element as a property, so without this setter `<kpzi-button form="...">` would throw.
   * Reading `form` still returns the form owner.
   */
  set form(id: string | null | undefined) {
    setFormAttribute(this, id);
  }

  // ---- Lifecycle ----

  connectedCallback(): void {
    // The Tab stop depends on the parent; see `tabStop` in update().
    this.#button.removeAttribute('tabindex');
    this.update();
    if (!warnedHostAriaLabel && this.hasAttribute('aria-label')) {
      warnedHostAriaLabel = true;
      console.warn(
        '<kpzi-button>: `aria-label` on the host is not forwarded to the inner button. Use the `label` attribute instead.',
        this,
      );
    }
  }

  formDisabledCallback(disabled: boolean): void {
    this.#formDisabled = disabled;
    this.update();
  }

  formResetCallback(): void {
    // A button holds no user-editable state.
  }

  // ---- Internals ----

  get #isDisabled(): boolean {
    return this.disabled || this.#formDisabled;
  }

  get #isBlocked(): boolean {
    return this.#isDisabled || this.loading;
  }

  /** Writes the current state into the inner button. Cheap and idempotent, so it ignores `changed`. */
  protected override update(): void {
    const button = syncActionControl(this.#button, {
      href: this.href,
      disabled: this.#isDisabled,
      loading: this.loading,
      // A group promises a Tab stop per child, even with macOS WebKit's default keyboard setting.
      tabStop: this.parentElement?.localName === 'kpzi-button-group',
    });
    this.#button = button;
    syncNativeTriggerState(button, this.href ? { expanded: '', haspopup: '' } : this);
    // The same classes plain-HTML users put on a native control (HTML/CSS layer, button.css).
    button.className = `kpzi-button kpzi-button--${this.variant} kpzi-button--${this.size}`;

    if (this.loading) {
      button.setAttribute('aria-busy', 'true');
      button.setAttribute('aria-disabled', 'true');
    } else {
      button.removeAttribute('aria-busy');
      if (this.href && this.#isDisabled) button.setAttribute('aria-disabled', 'true');
      else button.removeAttribute('aria-disabled');
    }

    const label = this.label;
    if (label) button.setAttribute('aria-label', label);
    else button.removeAttribute('aria-label');

    // Set on loading, cleared when loading ends so the next loading cycle re-announces.
    // Result messages ("Saved") are the page's responsibility. Only write on change, so
    // unrelated attribute updates do not re-announce.
    const statusText = this.loading ? this.loadingLabel : '';
    if (this.#status.textContent !== statusText) this.#status.textContent = statusText;
  }

  #onClickCapture = (event: MouseEvent): void => {
    if (!this.#isBlocked) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  };

  #onClick = (event: MouseEvent): void => {
    const type = this.type;
    if (this.href || type === 'button' || this.#isBlocked) return;
    // Mirror native activation behaviour: run after every listener has had the chance to
    // call preventDefault(). A macrotask is used because microtasks run between listeners
    // for user-initiated events.
    setTimeout(() => {
      if (event.defaultPrevented || this.href || this.#isBlocked) return;
      const form = this.#internals.form;
      if (!form) return;
      if (type === 'reset') {
        form.reset();
        return;
      }
      this.#submit(form);
    });
  };

  #submit(form: HTMLFormElement): void {
    // A custom element cannot be a native submitter, so contribute name/value only for the
    // duration of this submission, and expose the host as SubmitEvent.submitter.
    const name = this.getAttribute('name');
    if (name) this.#internals.setFormValue(this.value);
    const exposeSubmitter = (submitEvent: Event) => {
      Object.defineProperty(submitEvent, 'submitter', {
        configurable: true,
        enumerable: true,
        value: this,
      });
    };
    form.addEventListener('submit', exposeSubmitter, { capture: true, once: true });
    try {
      form.requestSubmit();
    } finally {
      form.removeEventListener('submit', exposeSubmitter, { capture: true });
      this.#internals.setFormValue(null);
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-button': KpziButton;
  }
}
