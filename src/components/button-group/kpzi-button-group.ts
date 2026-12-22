import { KpziElement, bool, str } from '../../core';
import { buttonGroupHostStyles, buttonGroupStyles } from './kpzi-button-group.css';

/**
 * The public attribute/property API of `<kpzi-button-group>`. Each key is a reflecting property; its attribute
 * is the kebab-case form. The React adapter props and the JSX attribute types are derived from this
 * object, so add or change props here only.
 */
export const buttonGroupProps = {
  /** Required, localised accessible name for the related actions. */
  label: str(),
  /** Join the buttons into a single shape. */
  connected: bool(),
};

/**
 * `<kpzi-button-group>` groups related actions or independent toggles without managing selection.
 *
 * Visuals come from the HTML/CSS layer (`button-group.css`): the inner element carries the same
 * `.kpzi-button-group` classes as plain HTML and the shadow root adopts that stylesheet. This class adds
 * behaviour only.
 *
 * The host is a named group; the slotted controls retain their own semantics and Tab stops.
 * @slot - Two to five related buttons.
 * @csspart button-group - The inner native `<div>`.
 */
export class KpziButtonGroup extends KpziElement({
  props: buttonGroupProps,
  styles: [buttonGroupStyles, buttonGroupHostStyles],
  shadow: { mode: 'open' },
}) {
  readonly #inner: HTMLElement;
  readonly #internals: ElementInternals;
  #pressedKey: string | null = null;
  #pointer: { id: number; child: HTMLElement; position: number } | null = null;
  readonly #childObserver = new MutationObserver(() => {
    if (this.#pointer && this.#isUnavailable(this.#pointer.child)) this.#clearPointer();
    const position = Number(this.#inner.dataset.keyActive);
    if (position && this.#isUnavailable(this.children[position - 1])) this.#clearKeyPress();
  });

  constructor() {
    super();
    this.#internals = this.attachInternals();
    this.#internals.role = 'group';
    const inner = document.createElement('div');
    inner.className = 'kpzi-button-group';
    inner.setAttribute('part', 'button-group');
    const slot = document.createElement('slot');
    slot.addEventListener('slotchange', this.#syncChildren);
    inner.append(slot);
    this.renderRoot.append(inner);
    this.#inner = inner;
    this.addEventListener('keydown', this.#onKeyDown);
    this.addEventListener('keyup', this.#onKeyUp);
    this.addEventListener('focusout', this.#clearKeyPress);
    this.addEventListener('pointerdown', this.#onPointerDown);
    this.updateAll();
  }

  connectedCallback(): void {
    const view = this.ownerDocument.defaultView;
    view?.addEventListener('blur', this.#clearPresses);
    view?.addEventListener('pointermove', this.#onPointerMove);
    view?.addEventListener('pointerup', this.#onPointerEnd);
    view?.addEventListener('pointercancel', this.#onPointerEnd);
    this.#childObserver.observe(this, {
      subtree: true,
      attributes: true,
      attributeFilter: ['disabled', 'loading'],
    });
    this.#syncChildren();
  }

  disconnectedCallback(): void {
    const view = this.ownerDocument.defaultView;
    view?.removeEventListener('blur', this.#clearPresses);
    view?.removeEventListener('pointermove', this.#onPointerMove);
    view?.removeEventListener('pointerup', this.#onPointerEnd);
    view?.removeEventListener('pointercancel', this.#onPointerEnd);
    this.#childObserver.disconnect();
    this.#clearPresses();
  }

  /** Writes the current state into the shadow DOM. */
  protected override update(): void {
    this.#inner.className = `kpzi-button-group${this.connected ? ' kpzi-button-group--connected' : ''}`;
    this.#internals.ariaLabel = this.label || null;
    if (this.connected) this.#clearPresses();
  }

  // Chromium does not apply :active to a native button on Space or Enter. Track that visual
  // state on the internal container, without intercepting the button's native activation.
  #onKeyDown = (event: KeyboardEvent): void => {
    if (
      this.connected ||
      this.#pressedKey !== null ||
      event.defaultPrevented ||
      event.isComposing ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      (event.key !== ' ' && event.key !== 'Enter')
    )
      return;
    const path = event.composedPath();
    const control = path[0];
    if (
      !(control instanceof HTMLButtonElement) ||
      control.disabled ||
      control.getAttribute('aria-disabled') === 'true'
    )
      return;
    const child = path.find(
      (node): node is HTMLElement =>
        node instanceof HTMLElement &&
        node.parentElement === this &&
        (node.localName === 'kpzi-button' || node.localName === 'kpzi-icon-button'),
    );
    if (!child || child.hasAttribute('disabled') || child.hasAttribute('loading')) return;
    const position = Array.from(this.children).indexOf(child) + 1;
    if (position < 1 || position > 5) return;
    this.#pressedKey = event.key;
    this.#inner.dataset.keyActive = String(position);
  };

  #onKeyUp = (event: KeyboardEvent): void => {
    if (event.key === this.#pressedKey) this.#clearKeyPress();
  };

  #clearKeyPress = (): void => {
    this.#pressedKey = null;
    delete this.#inner.dataset.keyActive;
  };

  #syncChildren = (): void => {
    this.#clearPresses();
    this.#inner.toggleAttribute(
      'data-text',
      [...this.children].some((child) => child.localName === 'kpzi-button'),
    );
    this.#inner.dataset.count = String(this.children.length);
  };

  #isUnavailable(child: Element | undefined): boolean {
    return (
      !child ||
      child.matches(':disabled') ||
      child.hasAttribute('disabled') ||
      child.hasAttribute('loading')
    );
  }

  #onPointerDown = (event: PointerEvent): void => {
    if (this.connected || !event.isPrimary || event.button !== 0 || this.#pointer) return;
    const path = event.composedPath();
    const control = path.find(
      (node): node is HTMLButtonElement => node instanceof HTMLButtonElement,
    );
    if (!(control instanceof HTMLButtonElement) || control.disabled) return;
    const child = path.find(
      (node): node is HTMLElement =>
        node instanceof HTMLElement &&
        node.parentElement === this &&
        (node.localName === 'kpzi-button' || node.localName === 'kpzi-icon-button'),
    );
    if (!child || this.#isUnavailable(child)) return;
    const position = [...this.children].indexOf(child) + 1;
    if (position < 1 || position > 5) return;
    this.#pointer = { id: event.pointerId, child, position };
    this.#inner.dataset.pointerActive = String(position);
  };

  #onPointerMove = (event: PointerEvent): void => {
    if (!this.#pointer || event.pointerId !== this.#pointer.id) return;
    const { child, position } = this.#pointer;
    const rect = child.getBoundingClientRect();
    if (
      !this.#isUnavailable(child) &&
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom
    )
      this.#inner.dataset.pointerActive = String(position);
    else delete this.#inner.dataset.pointerActive;
  };

  #onPointerEnd = (event: PointerEvent): void => {
    if (event.pointerId === this.#pointer?.id) this.#clearPointer();
  };

  #clearPointer = (): void => {
    this.#pointer = null;
    delete this.#inner.dataset.pointerActive;
  };

  #clearPresses = (): void => {
    this.#clearKeyPress();
    this.#clearPointer();
  };
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-button-group': KpziButtonGroup;
  }
}
