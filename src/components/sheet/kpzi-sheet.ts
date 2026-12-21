import { KpziElement, KpziModalSurfaceController, bool, oneOf, str } from '../../core';
import { SHEET_SIDES, sheetHostStyles, sheetStyles } from './kpzi-sheet.css';

export type KpziSheetSide = (typeof SHEET_SIDES)[number];

/**
 * The public attribute/property API of `<kpzi-sheet>`. Each key is a reflecting property; its attribute
 * is the kebab-case form. The React adapter props and the JSX attribute types derive from it.
 */
export const sheetProps = {
  /** `block-end` (a bottom sheet) or `inline-end` (a side sheet; it flips right-to-left). */
  side: oneOf(SHEET_SIDES, 'block-end'),
  /**
   * A standard sheet: in the page flow beside the content, with no scrim and no focus change. Without
   * it the sheet is modal. (A boolean that is off by default, so it works as an HTML attribute.)
   */
  standard: bool(),
  /** Whether the sheet is showing. Reflects; `show()` and `hide()` set it. */
  open: bool(),
  /** Accessible name when there is no `headline`. */
  label: str(),
  /** The visible headline, which also names the sheet. */
  headline: str(),
};

const isFocusable = (element: Element): element is HTMLElement =>
  element instanceof HTMLElement &&
  !element.matches(':disabled') &&
  element.tabIndex >= 0 &&
  element.checkVisibility();

/**
 * `<kpzi-sheet>`: supplementary content from the bottom or the inline end of the screen.
 *
 * Visuals come from the HTML/CSS layer (`sheet.css`). A modal sheet renders a native `<dialog>` on
 * the shared modal surface (`KpziModalSurfaceController`): top layer, scrim, inert page, focus moved
 * in and back, Escape and scrim click. A standard sheet renders an `<aside>` (a `complementary`
 * region) in the page flow and never moves focus.
 *
 * @slot - The sheet's content.
 * @csspart sheet - The inner `<dialog>` (modal) or `<aside>` (standard).
 * @csspart headline - The headline (`<h2>`).
 * @csspart content - The scrolling content area.
 * @fires toggle - When the sheet opens or closes.
 * @fires close-request - Cancelable. Before Escape or a scrim click closes a modal sheet.
 */
export class KpziSheet extends KpziElement({
  props: sheetProps,
  styles: [sheetStyles, sheetHostStyles],
  shadow: { mode: 'open' },
}) {
  readonly #dialog: HTMLDialogElement;
  readonly #aside: HTMLElement;
  readonly #parts: HTMLElement[];
  readonly #headline: HTMLHeadingElement;
  readonly #surface: KpziModalSurfaceController;
  readonly #slot: HTMLSlotElement;
  #wasOpen = false;

  constructor() {
    super();
    const handle = document.createElement('div');
    handle.className = 'kpzi-sheet__handle';
    handle.setAttribute('aria-hidden', 'true');
    // h2 until #171 (heading level of overlay headings) is decided.
    const headline = document.createElement('h2');
    headline.className = 'kpzi-sheet__headline';
    headline.id = 'headline';
    headline.setAttribute('part', 'headline');
    const content = document.createElement('div');
    content.className = 'kpzi-sheet__content';
    content.setAttribute('part', 'content');
    const slot = document.createElement('slot');
    content.append(slot);
    this.#parts = [handle, headline, content];
    this.#dialog = document.createElement('dialog');
    this.#aside = document.createElement('aside');
    for (const inner of [this.#dialog, this.#aside]) inner.setAttribute('part', 'sheet');
    // With nothing focusable inside, focus goes to the sheet itself, as for Dialog.
    this.#dialog.tabIndex = -1;
    this.#headline = headline;
    this.#slot = slot;
    this.#surface = new KpziModalSurfaceController(this.#dialog, {
      lightDismiss: () => true,
      // Popovers and search fields slotted into the sheet live in its light DOM.
      escapeRoot: this,
      focusInitial: () => this.#focusInitial(),
      onCancel: (event) => {
        const forwarded = new Event('close-request', { cancelable: true });
        if (!this.dispatchEvent(forwarded)) event.preventDefault();
      },
      onClose: () => {
        if (this.standard) return;
        this.open = false;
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

  connectedCallback(): void {
    this.updateAll();
  }

  disconnectedCallback(): void {
    this.#surface.dispose();
  }

  protected override update(): void {
    const inner = this.standard ? this.#aside : this.#dialog;
    const other = this.standard ? this.#dialog : this.#aside;
    if (inner.parentNode !== this.renderRoot) {
      if (other.parentNode) {
        if (other === this.#dialog) this.#surface.close();
        other.remove();
      }
      inner.append(...this.#parts);
      this.renderRoot.append(inner);
    }
    inner.className = `kpzi-sheet kpzi-sheet--${this.side}${this.standard ? ' kpzi-sheet--standard' : ''}`;
    this.#headline.textContent = this.headline;
    this.#headline.hidden = !this.headline;
    if (this.headline) {
      inner.setAttribute('aria-labelledby', this.#headline.id);
      inner.removeAttribute('aria-label');
    } else {
      inner.removeAttribute('aria-labelledby');
      if (this.label) inner.setAttribute('aria-label', this.label);
      else inner.removeAttribute('aria-label');
    }
    if (this.standard) {
      this.#aside.hidden = !this.open;
    } else if (this.isConnected) {
      this.#surface.sync(this.open);
    }
    if (this.open !== this.#wasOpen) {
      this.#wasOpen = this.open;
      if (this.isConnected) this.dispatchEvent(new Event('toggle'));
    }
  }

  #focusInitial(): void {
    const target = this.#slot
      .assignedElements({ flatten: true })
      .flatMap((element) => [element, ...element.querySelectorAll('*')])
      .find(isFocusable);
    if (target) target.focus();
    else this.#dialog.focus();
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-sheet': KpziSheet;
  }
}
