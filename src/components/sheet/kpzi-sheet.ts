import { KpziElement, KpziModalSurfaceController, bool, boolDefault, oneOf, str } from '../../core';
import { SHEET_SIDES, sheetHostStyles, sheetStyles } from './kpzi-sheet.css';

export type KpziSheetSide = (typeof SHEET_SIDES)[number];
export const sheetProps = {
  side: oneOf(SHEET_SIDES, 'block-end'),
  modal: boolDefault(true),
  open: bool(),
  label: str(),
  headline: str(),
};

export class KpziSheet extends KpziElement({
  props: sheetProps,
  styles: [sheetStyles, sheetHostStyles],
  shadow: { mode: 'open' },
}) {
  readonly #dialog: HTMLDialogElement;
  readonly #headline: HTMLHeadingElement;
  readonly #surface: KpziModalSurfaceController;
  readonly #slot: HTMLSlotElement;

  constructor() {
    super();
    const dialog = document.createElement('dialog');
    dialog.className = 'kpzi-sheet';
    dialog.setAttribute('part', 'sheet');
    const handle = document.createElement('div');
    handle.className = 'kpzi-sheet__handle';
    handle.setAttribute('aria-hidden', 'true');
    const headline = document.createElement('h2');
    headline.className = 'kpzi-sheet__headline';
    headline.setAttribute('part', 'headline');
    const content = document.createElement('div');
    content.className = 'kpzi-sheet__content';
    content.setAttribute('part', 'content');
    const slot = document.createElement('slot');
    content.append(slot);
    dialog.append(handle, headline, content);
    this.renderRoot.append(dialog);
    this.#dialog = dialog;
    this.#headline = headline;
    this.#slot = slot;
    this.#surface = new KpziModalSurfaceController(dialog, {
      lightDismiss: () => this.modal,
      focusInitial: () => this.#focusInitial(),
      onCancel: (event) => {
        const forwarded = new Event('close-request', { cancelable: true });
        if (!this.dispatchEvent(forwarded)) event.preventDefault();
        else this.open = false;
      },
      onClose: () => {
        this.open = false;
        this.dispatchEvent(new Event('toggle'));
      },
    });
    this.updateAll();
  }

  show(): void {
    this.open = true;
  }
  hide(): void {
    this.open = false;
  }

  protected override update(): void {
    this.#dialog.className = `kpzi-sheet kpzi-sheet--${this.side}${this.modal ? '' : ' kpzi-sheet--standard'}`;
    this.#headline.textContent = this.headline;
    this.#headline.hidden = !this.headline;
    this.#headline.id = 'headline';
    if (this.headline) this.#dialog.setAttribute('aria-labelledby', this.#headline.id);
    else if (this.label) this.#dialog.setAttribute('aria-label', this.label);
    else this.#dialog.removeAttribute('aria-label');
    this.#dialog.setAttribute('role', 'dialog');
    if (this.modal) this.#dialog.setAttribute('aria-modal', 'true');
    else this.#dialog.removeAttribute('aria-modal');
    if (this.isConnected && this.modal) this.#surface.sync(this.open);
    else if (this.open) this.#dialog.setAttribute('open', '');
    else this.#dialog.removeAttribute('open');
  }

  connectedCallback(): void {
    this.updateAll();
  }
  disconnectedCallback(): void {
    this.#surface.dispose();
  }

  #focusInitial(): void {
    const assigned = this.#slot.assignedElements({ flatten: true });
    const target = assigned
      .flatMap((element) => [element, ...element.querySelectorAll('*')])
      .find(
        (element) =>
          element instanceof HTMLElement &&
          !element.matches(':disabled') &&
          element.tabIndex >= 0 &&
          element.checkVisibility(),
      );
    if (target instanceof HTMLElement) target.focus();
    else this.#dialog.focus();
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-sheet': KpziSheet;
  }
}
