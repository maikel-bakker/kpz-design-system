import { KpziElement, KpziModalSurfaceController, bool, oneOf, str } from '../../core';
import { SHEET_DETENTS, SHEET_SIDES, sheetHostStyles, sheetStyles } from './kpzi-sheet.css';

export type KpziSheetSide = (typeof SHEET_SIDES)[number];
export type KpziSheetDetent = (typeof SHEET_DETENTS)[number];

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
   * Lets a modal bottom sheet rest at half and at full height. People drag it between the two, or
   * press the handle.
   */
  detents: bool(),
  /**
   * The height a sheet with `detents` rests at. Reflects. What the user changes lasts until the sheet
   * closes; then it goes back to what it was.
   */
  detent: oneOf(SHEET_DETENTS, 'half'),
  /**
   * Accessible name of the handle, a button that closes a modal bottom sheet. Set it in the page's
   * language.
   */
  handleLabel: str('Close'),
  /**
   * Accessible name of the handle with `detents`: a toggle button, pressed at full height. Set it in
   * the page's language.
   */
  fullHeightLabel: str('Full height'),
};

/** Movement, in px, before a press on the handle becomes a drag. */
const DRAG_SLOP = 4;
/** A flick at least this fast (px per ms) goes to the next resting height, or dismisses. */
const FLICK_VELOCITY = 0.5;
/** A flick still has to travel this far, in px. */
const FLICK_DISTANCE = 24;
/** A pointer held still this long, in ms, before release is not a flick. */
const FLICK_WINDOW = 80;

interface Drag {
  readonly pointerId: number;
  readonly startY: number;
  /** How far below its full height the sheet rested, in px. */
  readonly rest: number;
  /** How far below its full height resting at half is, in px; 0 without detents. */
  readonly half: number;
  /** How far below its full height the sheet is now, in px. */
  offset: number;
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
 * dragged down. With `detents` it rests at half or full height instead, and the handle switches
 * between them. A standard sheet renders an `<aside>` (a `complementary`
 * region) in the page flow and never moves focus.
 *
 * @slot - The sheet's content.
 * @csspart sheet - The inner `<dialog>` (modal) or `<aside>` (standard).
 * @csspart handle - The handle: a button in a modal bottom sheet, otherwise decorative.
 * @csspart headline - The headline (`<h2>`).
 * @csspart content - The scrolling content area.
 * @fires toggle - When the sheet opens or closes.
 * @fires detent-change - When the user moved a sheet with `detents` to its other resting height.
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
  /** The detent to go back to when the sheet closes, once the user has changed it. */
  #detentBefore: KpziSheetDetent | null = null;
  #settingDetent = false;
  #lastDetent: KpziSheetDetent = 'half';
  /** The detent on screen: `detent`, except while the sheet slides out. */
  #shownDetent: KpziSheetDetent = 'half';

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
      if (this.#dragged) return;
      if (this.detents) this.#userDetent(this.detent === 'half' ? 'full' : 'half');
      else this.#surface.requestClose();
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
    this.#handleButton.setAttribute(
      'aria-label',
      this.detents ? this.fullHeightLabel : this.handleLabel,
    );
    if (!this.open || !this.#isDraggable) this.#endDrag();
    // A detent the app sets is not the user's, so it stays when the sheet closes.
    if (this.detent !== this.#lastDetent && !this.#settingDetent) this.#detentBefore = null;
    this.#lastDetent = this.detent;
    if (this.detents) {
      this.#handleButton.setAttribute('aria-pressed', String(this.detent === 'full'));
    } else {
      this.#handleButton.removeAttribute('aria-pressed');
    }
    // A closing sheet slides out at the height it had.
    if (this.open) this.#shownDetent = this.detent;
    this.#renderClass(inner);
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
      if (!this.open && this.#detentBefore) this.detent = this.#detentBefore;
      if (this.isConnected) this.dispatchEvent(new Event('toggle'));
    }
  }

  #renderClass(inner: HTMLElement): void {
    // While it is dragged the sheet shows all of its content, down to the viewport's edge.
    const detent = this.#drag?.moving ? 'full' : this.#shownDetent;
    inner.className = [
      `kpzi-sheet kpzi-sheet--${this.side}`,
      this.standard && 'kpzi-sheet--standard',
      this.#isDraggable && this.detents && `kpzi-sheet--${detent}`,
    ]
      .filter(Boolean)
      .join(' ');
  }

  #userDetent(detent: KpziSheetDetent): void {
    // While the sheet slides out its handle can still be pressed, which must not change how it opens.
    if (!this.open || detent === this.detent) return;
    this.#detentBefore ??= this.detent;
    this.#settingDetent = true;
    this.detent = detent;
    this.#settingDetent = false;
    this.dispatchEvent(new Event('detent-change'));
  }

  /** Only a modal bottom sheet can be dragged. */
  get #isDraggable(): boolean {
    return !this.standard && this.side === 'block-end';
  }

  // The listeners are on the window, not on a captured handle, so the drag goes on wherever the
  // pointer moves, also over the inert page.
  #onDragStart = (event: PointerEvent): void => {
    if (!this.#isDraggable || this.#drag || !event.isPrimary || event.button !== 0) return;
    this.#dragged = false;
    // The layer's min-block-size is the half height, in px once computed.
    const half = this.detents
      ? this.#dialog.offsetHeight - parseFloat(getComputedStyle(this.#dialog).minBlockSize)
      : 0;
    const rest = this.detents && this.detent === 'half' ? half : 0;
    this.#drag = {
      rest,
      half,
      offset: rest,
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
    drag.distance = event.clientY - drag.startY;
    if (!drag.moving) {
      if (Math.abs(drag.distance) < DRAG_SLOP) return;
      drag.moving = true;
      this.#renderClass(this.#dialog);
    }
    // It never goes above its full height.
    drag.offset = Math.max(0, drag.rest + drag.distance);
    drag.velocity = (event.clientY - drag.lastY) / Math.max(1, event.timeStamp - drag.lastTime);
    drag.lastY = event.clientY;
    drag.lastTime = event.timeStamp;
    // The sheet follows the pointer; the transition comes back on release.
    this.#dialog.style.transition = 'none';
    this.#dialog.style.translate = `0 ${drag.offset}px`;
  };

  #onDragEnd = (event: PointerEvent): void => {
    const drag = this.#drag;
    if (!drag || event.pointerId !== drag.pointerId) return;
    const { distance, half, moving, offset } = drag;
    const velocity = event.timeStamp - drag.lastTime > FLICK_WINDOW ? 0 : drag.velocity;
    const height = this.#dialog.offsetHeight;
    // Without the inline styles the sheet animates from where it was let go: out when it closes, to
    // where it rests when it stays, also after a cancelled `close-request`.
    this.#endDrag();
    if (!moving) return;
    this.#dragged = true;
    setTimeout(() => {
      this.#dragged = false;
    });
    const flicked = Math.abs(distance) > FLICK_DISTANCE && Math.abs(velocity) > FLICK_VELOCITY;
    // A flick goes to the next stop in its direction, a slow drag to the nearest one. The stops are
    // full height, half height (with detents) and closed.
    const closes = flicked ? velocity > 0 && offset >= half : offset > (half + height) / 2;
    if (closes) this.#surface.requestClose();
    else if (this.detents) {
      const toFull = flicked ? velocity < 0 : offset < half / 2;
      this.#userDetent(toFull ? 'full' : 'half');
    }
  };

  #onDragCancel = (event: PointerEvent): void => {
    if (event.pointerId === this.#drag?.pointerId) this.#endDrag();
  };

  #endDrag(): void {
    if (!this.#drag) return;
    this.#drag = null;
    this.#renderClass(this.#dialog);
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
