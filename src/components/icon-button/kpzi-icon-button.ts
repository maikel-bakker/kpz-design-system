import {
  KpziElement,
  TRIGGER_EXPANDED_VALUES,
  TRIGGER_POPUP_VALUES,
  bool,
  oneOf,
  setFormAttribute,
  str,
  syncNativeTriggerState,
  warnHostAriaLabel,
} from '../../core';
import { syncActionControl } from '../../core/action-control';
import {
  ICON_BUTTON_VARIANTS,
  iconButtonHostStyles,
  iconButtonStyles,
} from './kpzi-icon-button.css';

export type KpziIconButtonVariant = (typeof ICON_BUTTON_VARIANTS)[number];
export type KpziIconButtonType = 'button' | 'submit' | 'reset';

const ICON_BUTTON_TYPES: readonly KpziIconButtonType[] = ['button', 'submit', 'reset'];

/**
 * Default emphasis: `tertiary` (M3 standard, no container). Most icon buttons sit in toolbars,
 * app bars and list rows, where a container on every one would compete with the content.
 */
export const KPZI_ICON_BUTTON_DEFAULT_VARIANT: KpziIconButtonVariant = 'tertiary';
export const KPZI_ICON_BUTTON_DEFAULT_TYPE: KpziIconButtonType = 'button';

/**
 * The public attribute/property API of `<kpzi-icon-button>`. Each key is a reflecting property;
 * its attribute is the kebab-case form. The React adapter props and the JSX attribute types are
 * derived from this object, so add or change props here only.
 */
export const iconButtonProps = {
  /** Expanded state of a controlled popup; omit when there is no popup. */
  expanded: oneOf(TRIGGER_EXPANDED_VALUES, ''),
  /** Type of popup opened by this button; omit when there is no popup. */
  haspopup: oneOf(TRIGGER_POPUP_VALUES, ''),
  /**
   * Emphasis, named like Button's weights: `tertiary` (M3 standard, default), `secondary` (M3
   * outlined), `tonal` (M3 filled tonal), `primary` (M3 filled). Invalid values fall back to
   * `tertiary`.
   */
  variant: oneOf(ICON_BUTTON_VARIANTS, KPZI_ICON_BUTTON_DEFAULT_VARIANT),
  /**
   * Required. The accessible name, applied as the inner button's `aria-label`: the action, not
   * the glyph ("Delete draft", not "Trash can"). A missing label logs a console warning, once per element.
   */
  label: str(),
  /**
   * Toggle button: exposes `aria-pressed` and flips `selected` on activation, firing `change`.
   * Without it, `selected` is ignored.
   */
  toggle: bool(),
  /** Selected (pressed) state of a toggle. Reflects: activation updates the attribute. */
  selected: bool(),
  /** Disables the button. A disabled ancestor `<fieldset>` disables it too. */
  disabled: bool(),
  /** Navigate to a destination using a native link when this is set. */
  href: str(),
  /** Form behaviour. Default `button`. A toggle should stay `button`. */
  type: oneOf(ICON_BUTTON_TYPES, KPZI_ICON_BUTTON_DEFAULT_TYPE),
  /** Submitted with `value` only when this button submits the form. */
  name: str(),
  /** Submitted with `name` only when this button submits the form. */
  value: str(),
};

/**
 * `<kpzi-icon-button>`: a form-associated, icon-only action or toggle button wrapping a native
 * `<button>`.
 *
 * Visuals come from the HTML/CSS layer (`icon-button.css`): the inner button carries the same
 * `.kpzi-icon-button` classes as a plain-HTML icon button and the shadow root adopts that
 * stylesheet. This class adds behaviour only: the accessible name from `label`, the toggle state
 * (`aria-pressed`), blocking activation while disabled, and form submit and reset.
 *
 * The icon goes in the default slot, usually a `<kpzi-icon>` without a `label` of its own: the
 * button is named, the icon stays decorative. To show a different glyph while selected, swap the
 * slotted icon (or its `name`) on `change`.
 *
 * @slot - The icon: one `<kpzi-icon>` (24px, the default size) or an inline `<svg class="kpzi-icon">`.
 * @attr label - Required accessible name, applied as the inner button's `aria-label`.
 * @csspart button - The native `<button>` or `<a>`.
 * @fires click - Native click, bubbles from the host. Suppressed while disabled.
 * @fires change - A toggle's `selected` changed by user activation. Bubbles; not cancelable.
 */
export class KpziIconButton extends KpziElement({
  props: iconButtonProps,
  styles: [iconButtonStyles, iconButtonHostStyles],
  shadow: { mode: 'open', delegatesFocus: true },
}) {
  static formAssociated = true;

  readonly #internals: ElementInternals;
  #button: HTMLButtonElement | HTMLAnchorElement;
  #formDisabled = false;
  #warnedMissingLabel = false;

  constructor() {
    super();
    this.#internals = this.attachInternals();

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'kpzi-icon-button';
    button.setAttribute('part', 'button');
    button.append(document.createElement('slot'));

    this.renderRoot.append(button);
    this.#button = button;

    // Capture on the host runs before any host or ancestor bubble listener, so a disabled
    // button never delivers a click to consumers.
    this.addEventListener('click', this.#onClickCapture, { capture: true });
    this.addEventListener('click', this.#onClick);

    this.updateAll();
  }

  // ---- Properties ----
  // Schema props (variant, label, toggle, selected, disabled, type, name, value) are generated
  // from `iconButtonProps` by KpziElement.

  /** The form owner, as for native buttons. */
  get form(): HTMLFormElement | null {
    return this.#internals.form;
  }

  set form(id: string | null | undefined) {
    setFormAttribute(this, id);
  }

  // ---- Lifecycle ----

  connectedCallback(): void {
    // The Tab stop depends on the parent; see `tabStop` in update().
    this.#button.removeAttribute('tabindex');
    this.update();
    warnHostAriaLabel(this);
    // Once per element, so every unnamed button on a page is reported. Checked in a microtask,
    // so frameworks that set attributes right after inserting the element do not trigger a false
    // warning.
    queueMicrotask(() => {
      if (this.#warnedMissingLabel || !this.isConnected || this.label.trim()) return;
      this.#warnedMissingLabel = true;
      console.warn(
        '<kpzi-icon-button>: missing `label`. An icon button has no visible text, so `label` is its only accessible name.',
        this,
      );
    });
  }

  formDisabledCallback(disabled: boolean): void {
    this.#formDisabled = disabled;
    this.update();
  }

  formResetCallback(): void {
    // A button holds no form value. A toggle's `selected` is UI state, not a form value, so a
    // form reset leaves it alone.
  }

  // ---- Internals ----

  get #isDisabled(): boolean {
    return this.disabled || this.#formDisabled;
  }

  /** Writes the current state into the inner button. Cheap and idempotent, so it ignores `changed`. */
  protected override update(): void {
    const button = syncActionControl(this.#button, {
      href: this.href,
      disabled: this.#isDisabled,
      // A group promises a Tab stop per child, even with macOS WebKit's default keyboard setting.
      tabStop: this.parentElement?.localName === 'kpzi-button-group',
    });
    this.#button = button;
    syncNativeTriggerState(button, this.href ? { expanded: '', haspopup: '' } : this);
    // The same classes plain-HTML users put on a native control (HTML/CSS layer).
    button.className = `kpzi-icon-button kpzi-icon-button--${this.variant}`;
    if (this.href && this.#isDisabled) button.setAttribute('aria-disabled', 'true');
    else button.removeAttribute('aria-disabled');

    if (!this.href && this.toggle) button.setAttribute('aria-pressed', String(this.selected));
    else button.removeAttribute('aria-pressed');

    const label = this.label.trim();
    if (label) button.setAttribute('aria-label', label);
    else button.removeAttribute('aria-label');
  }

  #onClickCapture = (event: MouseEvent): void => {
    if (!this.#isDisabled) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  };

  #onClick = (event: MouseEvent): void => {
    if (this.href || this.#isDisabled) return;

    if (this.toggle && !event.defaultPrevented) {
      this.selected = !this.selected;
      this.dispatchEvent(new Event('change', { bubbles: true }));
    }

    const type = this.type;
    if (type === 'button') return;
    // Mirror native activation behaviour: run after every listener has had the chance to
    // call preventDefault(). A macrotask is used because microtasks run between listeners
    // for user-initiated events.
    setTimeout(() => {
      if (event.defaultPrevented || this.href || this.#isDisabled) return;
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
    'kpzi-icon-button': KpziIconButton;
  }
}
