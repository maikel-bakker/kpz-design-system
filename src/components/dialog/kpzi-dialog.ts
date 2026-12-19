import { KpziElement, bool, str, warnHostAriaLabel } from '../../core';
import { dialogHostStyles, dialogStyles } from './kpzi-dialog.css';

/**
 * The public attribute/property API of `<kpzi-dialog>`. Each key is a reflecting property; its
 * attribute is the kebab-case form. The React adapter props and the JSX attribute types are
 * derived from this object, so add or change props here only.
 */
export const dialogProps = {
  /**
   * Whether the dialog is open. Reflects: setting it to true opens the dialog as a modal
   * (`showModal()`), false closes it, and closing it any other way (Escape, a backdrop click,
   * `<form method="dialog">`, `close()`) removes the attribute.
   */
  open: bool(),
  /**
   * The headline: rendered as the dialog's `<h2>` and its accessible name. Set it on every
   * dialog; use `label` only when the dialog cannot show a headline.
   */
  headline: str(),
  /**
   * Accessible-name override, applied as the inner dialog's `aria-label` when there is no
   * `headline`. Prefer a visible `headline`.
   */
  label: str(),
  /**
   * An alert dialog (`role="alertdialog"`): an urgent message or a confirmation that needs a
   * response. Turns light dismiss off, so only an action or Escape closes it, and describes the
   * dialog by its content.
   */
  alert: bool(),
  /**
   * Turns light dismiss off: a click on the backdrop no longer closes the dialog. Escape still
   * does. Attribute `no-light-dismiss`.
   */
  noLightDismiss: bool(),
};

/**
 * Open `<kpzi-dialog>` elements, the last opened last. Only the topmost handles Escape, so Escape
 * in a dialog opened from another dialog closes that one only.
 */
const openDialogs: KpziDialog[] = [];

/** Elements a user can reach with Tab, for the initial-focus fallback. */
const FOCUSABLE =
  'a[href], area[href], button, input:not([type="hidden"]), select, textarea, iframe, summary, [contenteditable=""], [contenteditable="true"], [tabindex]';

const isFocusable = (element: Element): element is HTMLElement => {
  if (!(element instanceof HTMLElement)) return false;
  if (element.matches(':disabled') || element.closest('[inert]')) return false;
  if (element.shadowRoot?.delegatesFocus) return true;
  if (!element.matches(FOCUSABLE) || element.tabIndex < 0) return false;
  return element.checkVisibility();
};

/**
 * Whether `root` holds an open popover that Escape closes (`auto` or `hint`, not `manual`),
 * looking into open shadow roots. The browser closes the topmost popover before the dialog.
 */
const hasOpenPopover = (root: ParentNode): boolean => {
  for (const element of root.querySelectorAll('*')) {
    if (element.matches(':popover-open') && element.getAttribute('popover') !== 'manual') {
      return true;
    }
    if (element.shadowRoot && hasOpenPopover(element.shadowRoot)) return true;
  }
  return false;
};

/**
 * `<kpzi-dialog>`: a modal dialog (Material 3 basic dialog) built on the native `<dialog>` and
 * `showModal()`. The browser puts it in the top layer, makes the page inert, moves focus into the
 * dialog and back to the opener on close.
 *
 * Visuals come from the HTML/CSS layer (`dialog.css`): the shadow root renders the same
 * `.kpzi-dialog` markup as plain HTML and adopts that stylesheet. This class adds behaviour:
 * the `open` attribute, cancelable Escape and light dismiss, `<form method="dialog">` support
 * across the shadow boundary, an initial-focus fallback, and events from the host.
 *
 * @slot - Content: supporting text, and any other content (a form, a list).
 * @slot actions - Action buttons, aligned to the inline end. The confirming action goes last.
 * @csspart dialog - The inner native `<dialog class="kpzi-dialog">`.
 * @csspart headline - The `<h2>` that shows `headline` (hidden when empty).
 * @csspart content - Wrapper around the default slot; scrolls when the dialog is tall.
 * @csspart actions - Wrapper around the `actions` slot (hidden when empty).
 * @fires open - After the dialog opens. Not cancelable, does not bubble.
 * @fires cancel - Before Escape or a backdrop click closes the dialog. Cancelable: `preventDefault()` keeps it open. Does not bubble.
 * @fires close - After the dialog closes, however it was closed. Read `returnValue`. Does not bubble.
 */
export class KpziDialog extends KpziElement({
  props: dialogProps,
  styles: [dialogStyles, dialogHostStyles],
  shadow: { mode: 'open' },
}) {
  readonly #dialog: HTMLDialogElement;
  readonly #headline: HTMLHeadingElement;
  readonly #content: HTMLDivElement;
  readonly #actions: HTMLDivElement;
  readonly #defaultSlot: HTMLSlotElement;
  readonly #actionsSlot: HTMLSlotElement;
  /** Whether the current pointer press started outside the dialog box (light dismiss). */
  #pressedOutside = false;

  constructor() {
    super();

    const dialog = document.createElement('dialog');
    dialog.className = 'kpzi-dialog';
    dialog.setAttribute('part', 'dialog');

    const headline = document.createElement('h2');
    headline.className = 'kpzi-dialog__headline';
    headline.setAttribute('part', 'headline');
    headline.id = 'headline';

    const content = document.createElement('div');
    content.className = 'kpzi-dialog__content';
    content.setAttribute('part', 'content');
    content.id = 'content';
    const defaultSlot = document.createElement('slot');
    content.append(defaultSlot);

    const actions = document.createElement('div');
    actions.className = 'kpzi-dialog__actions';
    actions.setAttribute('part', 'actions');
    const actionsSlot = document.createElement('slot');
    actionsSlot.name = 'actions';
    actions.append(actionsSlot);

    dialog.append(headline, content, actions);
    this.renderRoot.append(dialog);

    this.#dialog = dialog;
    this.#headline = headline;
    this.#content = content;
    this.#actions = actions;
    this.#defaultSlot = defaultSlot;
    this.#actionsSlot = actionsSlot;

    actionsSlot.addEventListener('slotchange', this.#syncActions);
    dialog.addEventListener('cancel', this.#onNativeCancel);
    dialog.addEventListener('close', this.#onNativeClose);
    dialog.addEventListener('pointerdown', this.#onPointerDown);
    dialog.addEventListener('click', this.#onClick);
    // `<form method="dialog">` closes its nearest ancestor <dialog> in the same tree only, so a
    // slotted form never reaches the shadow dialog on its own. Submit bubbles in the light DOM.
    this.addEventListener('submit', this.#onSubmit);

    // Tall content scrolls; a scrolling area with nothing focusable in it must take focus itself,
    // so keyboard users can scroll it.
    new ResizeObserver(this.#syncScrollable).observe(content);
    defaultSlot.addEventListener('slotchange', this.#syncScrollable);

    this.#syncActions();
    this.updateAll();
  }

  // ---- Properties and methods ----
  // Schema props (open, headline, label, alert, noLightDismiss) are generated from `dialogProps`.

  /**
   * The dialog's return value: the `value` of the button that submitted a `<form method="dialog">`
   * inside it, or the argument of `close()`. Reset to `''` each time the dialog opens.
   */
  get returnValue(): string {
    return this.#dialog.returnValue;
  }

  set returnValue(value: string) {
    this.#dialog.returnValue = value;
  }

  /** Opens the dialog as a modal. The same as `showModal()` and `open = true`. */
  show(): void {
    this.open = true;
  }

  /** Opens the dialog as a modal. KPZI dialogs are always modal. */
  showModal(): void {
    this.open = true;
  }

  /** Closes the dialog, optionally setting `returnValue`. Fires `close`, not `cancel`. */
  close(returnValue?: string): void {
    if (this.#dialog.open) {
      if (returnValue === undefined) this.#dialog.close();
      else this.#dialog.close(returnValue);
      this.#untrack();
    } else if (returnValue !== undefined) {
      this.#dialog.returnValue = returnValue;
    }
    // The native `close` event follows in a task; reflect now, as `dialog.open` does.
    this.open = false;
  }

  /**
   * Asks the dialog to close as Escape does: fires a cancelable `cancel`, then closes unless a
   * listener called `preventDefault()`. Returns whether it closed.
   */
  requestClose(returnValue?: string): boolean {
    if (!this.#dialog.open) return false;
    const cancel = new Event('cancel', { cancelable: true });
    // Dispatched on the inner dialog, so it takes the same path as a native cancel.
    if (!this.#dialog.dispatchEvent(cancel)) return false;
    this.close(returnValue);
    return true;
  }

  // ---- Lifecycle ----

  connectedCallback(): void {
    warnHostAriaLabel(this);
    this.#syncOpen();
  }

  disconnectedCallback(): void {
    // A removed dialog leaves the top layer. Close it quietly (see #onNativeClose); the host keeps
    // `open`, so putting the element back opens it again.
    if (this.#dialog.open) this.#dialog.close();
    this.#untrack();
  }

  // ---- Internals ----

  protected override update(): void {
    const dialog = this.#dialog;
    const headline = this.headline;
    this.#headline.textContent = headline;
    this.#headline.hidden = !headline;

    if (headline) {
      dialog.setAttribute('aria-labelledby', this.#headline.id);
      dialog.removeAttribute('aria-label');
    } else {
      dialog.removeAttribute('aria-labelledby');
      if (this.label) dialog.setAttribute('aria-label', this.label);
      else dialog.removeAttribute('aria-label');
    }

    if (this.alert) {
      dialog.setAttribute('role', 'alertdialog');
      dialog.setAttribute('aria-describedby', this.#content.id);
    } else {
      dialog.removeAttribute('role');
      dialog.removeAttribute('aria-describedby');
    }

    this.#syncOpen();
  }

  get #lightDismiss(): boolean {
    return !this.alert && !this.noLightDismiss;
  }

  /** Opens or closes the inner dialog to match the `open` attribute. */
  #syncOpen(): void {
    const dialog = this.#dialog;
    if (!this.isConnected) return;
    if (this.open && !dialog.open) {
      dialog.returnValue = '';
      dialog.showModal();
      this.#track();
      // Measured first: a scrolling content area is a candidate for initial focus.
      this.#syncScrollable();
      this.#focusInitial();
      this.dispatchEvent(new Event('open'));
    } else if (!this.open && dialog.open) {
      dialog.close();
      this.#untrack();
    }
  }

  /** Registers the open dialog for Escape handling. */
  #track(): void {
    this.#untrack();
    openDialogs.push(this);
    document.addEventListener('keydown', this.#onDocumentKeyDown);
  }

  #untrack(): void {
    const index = openDialogs.indexOf(this);
    if (index >= 0) openDialogs.splice(index, 1);
    document.removeEventListener('keydown', this.#onDocumentKeyDown);
  }

  /**
   * `showModal()` focuses the first focusable element, or the one with `autofocus`, by walking
   * the dialog's descendants. Browsers that do not walk into the slotted light DOM focus the
   * dialog itself instead, so this repeats the step over the slotted content, in tree order: the
   * `autofocus` element first, then the first focusable element in the content, then the content
   * area itself when it scrolls (as in a plain `<dialog>` with `tabindex="0"` on its content, so
   * keyboard users start at the top of long text), then the first action.
   */
  #focusInitial(): void {
    const descendants = (slot: HTMLSlotElement): Element[] =>
      slot
        .assignedElements({ flatten: true })
        .flatMap((element) => [element, ...element.querySelectorAll('*')]);
    const content = descendants(this.#defaultSlot);
    const actions = descendants(this.#actionsSlot);
    const autofocus = [...content, ...actions].find(
      (element) => element.hasAttribute('autofocus') && isFocusable(element),
    );
    const active = document.activeElement;
    if (autofocus) {
      if (active !== autofocus) (autofocus as HTMLElement).focus();
      return;
    }
    // The browser already found a focusable element in the content: keep it.
    if (active !== null && content.includes(active)) return;
    const contentTarget =
      content.find(isFocusable) ?? (this.#content.tabIndex === 0 ? this.#content : undefined);
    if (contentTarget) {
      contentTarget.focus();
      return;
    }
    if (active !== null && actions.includes(active)) return;
    actions.find(isFocusable)?.focus();
  }

  #syncActions = (): void => {
    this.#actions.hidden = this.#actionsSlot.assignedNodes({ flatten: true }).length === 0;
  };

  /** Forwards the inner dialog's `cancel` (Escape, a close request) to the host. */
  #onNativeCancel = (event: Event): void => {
    const forwarded = new Event('cancel', { cancelable: event.cancelable });
    if (!this.dispatchEvent(forwarded)) event.preventDefault();
  };

  /**
   * The native `close` arrives in a task after the dialog closed. By then the element may have
   * left the page (closing it is not the user's close) or the dialog may be open again; either
   * way the event is stale and is not reported.
   */
  #onNativeClose = (): void => {
    if (!this.isConnected || this.#dialog.open) return;
    this.#untrack();
    this.open = false;
    this.dispatchEvent(new Event('close'));
  };

  /**
   * Escape closes through `requestClose()` instead of the browser's own close request: the
   * `cancel` is always cancelable (browsers make it non-cancelable after repeated presses without
   * other user activity), and a content listener that already handled Escape, for example a menu
   * closing itself, keeps the dialog open by calling `preventDefault()`. It listens on the
   * document because focus can leave the dialog (a click on the backdrop moves it to the body),
   * and only the topmost open dialog responds.
   */
  #onDocumentKeyDown = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) return;
    if (openDialogs.at(-1) !== this || !this.#dialog.open) return;
    const path = event.composedPath();
    // Escape the browser gives to something above the dialog stays theirs, as in a native dialog:
    // an open popover (a menu) closes first, and a search field with text clears first.
    const target = path[0];
    if (target instanceof HTMLInputElement && target.type === 'search' && target.value !== '') {
      return;
    }
    if (hasOpenPopover(this)) return;
    // Escape inside another open dialog (a plain <dialog> opened above this one) is its own.
    if (
      !path.includes(this.#dialog) &&
      path.some((node) => node instanceof HTMLDialogElement && node.open)
    ) {
      return;
    }
    event.preventDefault();
    this.requestClose();
  };

  #syncScrollable = (): void => {
    const content = this.#content;
    if (content.scrollHeight > content.clientHeight) content.tabIndex = 0;
    else content.removeAttribute('tabindex');
  };

  /** True when a pointer event is on the backdrop: on the dialog element but outside its box. */
  #isOutside(event: MouseEvent): boolean {
    if (event.composedPath()[0] !== this.#dialog) return false;
    const box = this.#dialog.getBoundingClientRect();
    return (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    );
  }

  #onPointerDown = (event: PointerEvent): void => {
    this.#pressedOutside = this.#isOutside(event);
  };

  /**
   * Light dismiss: a click that starts and ends on the backdrop closes the dialog, as Escape does.
   * A drag that starts inside the dialog (selecting text) and ends outside does not.
   */
  #onClick = (event: MouseEvent): void => {
    const pressedOutside = this.#pressedOutside;
    this.#pressedOutside = false;
    if (!pressedOutside || !this.#lightDismiss || !this.#isOutside(event)) return;
    this.requestClose();
  };

  #onSubmit = (event: SubmitEvent): void => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || !this.#dialog.open) return;
    // The form's own dialog, if it has one in the light DOM, handles it.
    if (form.closest('dialog')) return;
    const submitter: HTMLElement | null = event.submitter;
    const method = (
      submitter?.getAttribute('formmethod') ??
      form.getAttribute('method') ??
      ''
    ).toLowerCase();
    if (method !== 'dialog') return;
    // Run after every listener has had the chance to call preventDefault(), as native does.
    setTimeout(() => {
      if (event.defaultPrevented) return;
      const value =
        submitter && 'value' in submitter && typeof submitter.value === 'string'
          ? submitter.value
          : undefined;
      this.close(value);
    });
  };
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-dialog': KpziDialog;
  }
}
