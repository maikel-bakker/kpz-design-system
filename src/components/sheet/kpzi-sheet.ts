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
  /**
   * Accessible name of the handle, a button that closes a modal bottom sheet. Set it in the page's
   * language.
   */
  handleLabel: str('Close'),
};

/** Movement, in px, before a press on the handle becomes a drag. */
const DRAG_SLOP = 4;
/** A drag past this share of the sheet's height dismisses it on release. */
const DISMISS_SHARE = 0.5;
/** A downward flick at least this fast (px per ms) dismisses it before that. */
const DISMISS_VELOCITY = 0.5;
/** A flick still has to travel this far, in px. */
const FLICK_DISTANCE = 24;
/** A pointer held still this long, in ms, before release is not a flick. */
const FLICK_WINDOW = 80;

interface Drag {
  readonly pointerId: number;
  readonly startY: number;
  distance: number;
  moving: boolean;
  lastY: number;
  lastTime: number;
  velocity: number;
}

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
 * in and back, Escape and scrim click. A modal bottom sheet also closes when its handle is pressed or
 * dragged down. A standard sheet renders an `<aside>` (a `complementary`
 * region) in the page flow and never moves focus.
 *
 * @slot - The sheet's content.
 * @csspart sheet - The inner `<dialog>` (modal) or `<aside>` (standard).
 * @csspart handle - The handle: a button in a modal bottom sheet, otherwise decorative.
 * @csspart headline - The headline (`<h2>`).
 * @csspart content - The scrolling content area.
 * @fires toggle - When the sheet opens or closes.
 * @fires close-request - Cancelable. Before Escape, a scrim click, the handle or a drag closes a modal sheet.
 */
export class KpziSheet extends KpziElement({
  props: sheetProps,
  styles: [sheetStyles, sheetHostStyles],
  shadow: { mode: 'open' },
}) {
  readonly #dialog: HTMLDialogElement;
  readonly #aside: HTMLElement;
  readonly #handle = document.createElement('div');
  readonly #handleButton = document.createElement('button');
  readonly #parts: HTMLElement[];
  readonly #headline: HTMLHeadingElement;
  readonly #surface: KpziModalSurfaceController;
  readonly #slot: HTMLSlotElement;
  #wasOpen = false;
  #drag: Drag | null = null;
  #dragged = false;

  constructor() {
    super();
    this.#handle.className = 'kpzi-sheet__handle';
    this.#handle.setAttribute('aria-hidden', 'true');
    this.#handleButton.type = 'button';
    this.#handleButton.className = 'kpzi-sheet__handle kpzi-sheet__handle--button';
    for (const handle of [this.#handle, this.#handleButton]) handle.setAttribute('part', 'handle');
    this.#handleButton.addEventListener('pointerdown', this.#onDragStart);
    this.#handleButton.addEventListener('click', () => {
      // The click that ends a drag is not a press on the handle.
      if (!this.#dragged) this.#surface.requestClose();
    });
    // h2 until #171 (heading level of overlay headings) is decided.
    const headline = document.createElement('h2');
    headline.className = 'kpzi-sheet__headline';
    headline.id = 'headline';
    headline.setAttribute('part', 'headline');
    headline.addEventListener('pointerdown', (event) => {
      // A mouse selects the headline's text; touch and pen drag the sheet by it.
      if (event.pointerType !== 'mouse') this.#onDragStart(event);
    });
    const content = document.createElement('div');
    content.className = 'kpzi-sheet__content';
    content.setAttribute('part', 'content');
    const slot = document.createElement('slot');
    content.append(slot);
    this.#parts = [headline, content];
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
    this.#endDrag();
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
    const handle = this.#isDraggable ? this.#handleButton : this.#handle;
    if (inner.firstElementChild !== handle) {
      this.#handle.remove();
      this.#handleButton.remove();
      inner.prepend(handle);
    }
    this.#handleButton.setAttribute('aria-label', this.handleLabel);
    if (!this.open || !this.#isDraggable) this.#endDrag();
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

  /** Only a modal bottom sheet can be dragged away. */
  get #isDraggable(): boolean {
    return !this.standard && this.side === 'block-end';
  }

  // The listeners are on the window, not on a captured handle, so the drag goes on wherever the
  // pointer moves, also over the inert page.
  #onDragStart = (event: PointerEvent): void => {
    if (!this.#isDraggable || this.#drag || !event.isPrimary || event.button !== 0) return;
    this.#dragged = false;
    this.#drag = {
      pointerId: event.pointerId,
      startY: event.clientY,
      distance: 0,
      moving: false,
      lastY: event.clientY,
      lastTime: event.timeStamp,
      velocity: 0,
    };
    window.addEventListener('pointermove', this.#onDragMove, true);
    window.addEventListener('pointerup', this.#onDragEnd, true);
    window.addEventListener('pointercancel', this.#onDragCancel, true);
  };

  #onDragMove = (event: PointerEvent): void => {
    const drag = this.#drag;
    if (!drag || event.pointerId !== drag.pointerId) return;
    drag.distance = Math.max(0, event.clientY - drag.startY);
    if (!drag.moving && Math.abs(event.clientY - drag.startY) < DRAG_SLOP) return;
    drag.moving = true;
    drag.velocity = (event.clientY - drag.lastY) / Math.max(1, event.timeStamp - drag.lastTime);
    drag.lastY = event.clientY;
    drag.lastTime = event.timeStamp;
    // The sheet follows the pointer; the transition comes back on release.
    this.#dialog.style.transition = 'none';
    this.#dialog.style.translate = `0 ${drag.distance}px`;
  };

  #onDragEnd = (event: PointerEvent): void => {
    const drag = this.#drag;
    if (!drag || event.pointerId !== drag.pointerId) return;
    const { distance, moving } = drag;
    const velocity = event.timeStamp - drag.lastTime > FLICK_WINDOW ? 0 : drag.velocity;
    const height = this.#dialog.offsetHeight;
    // Without the inline styles the sheet animates from where it was let go: out when it closes,
    // back when it stays, also after a cancelled `close-request`.
    this.#endDrag();
    if (!moving) return;
    this.#dragged = true;
    setTimeout(() => {
      this.#dragged = false;
    });
    if (
      distance > height * DISMISS_SHARE ||
      (distance > FLICK_DISTANCE && velocity > DISMISS_VELOCITY)
    )
      this.#surface.requestClose();
  };

  #onDragCancel = (event: PointerEvent): void => {
    if (event.pointerId === this.#drag?.pointerId) this.#endDrag();
  };

  #endDrag(): void {
    if (!this.#drag) return;
    this.#drag = null;
    window.removeEventListener('pointermove', this.#onDragMove, true);
    window.removeEventListener('pointerup', this.#onDragEnd, true);
    window.removeEventListener('pointercancel', this.#onDragCancel, true);
    this.#dialog.style.removeProperty('transition');
    this.#dialog.style.removeProperty('translate');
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
