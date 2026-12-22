import { KpziElement, bool, str } from '../../core';
import '../icon/index';
import { fabMenuItemHostStyles, fabMenuStyles } from './kpzi-fab-menu.css';

/** Public API for `<kpzi-fab-menu-item>`. */
export const fabMenuItemProps = {
  /** Registered KPZI icon name, rendered decoratively beside the label. */
  icon: str(),
  /** Passed as `detail.value` of the menu's `select` event; defaults to the label. */
  value: str(),
  /** Keeps the item in keyboard navigation but blocks activation. */
  disabled: bool(),
};

/**
 * One primary action in `<kpzi-fab-menu>`.
 *
 * The native button has `role="menuitem"` and remains out of the Tab order; its parent menu owns
 * roving focus and activation. Give it a non-empty label in the default slot and a registered
 * decorative icon.
 *
 * @slot - The visible and accessible action label.
 * @csspart item - The inner native menuitem button.
 * @csspart icon - The decorative icon wrapper.
 * @csspart label - The visible label.
 */
export class KpziFabMenuItem extends KpziElement({
  props: fabMenuItemProps,
  styles: [fabMenuStyles, fabMenuItemHostStyles],
  shadow: { mode: 'open', delegatesFocus: true },
}) {
  readonly #button: HTMLButtonElement;
  readonly #icon: HTMLSpanElement;
  #iconNode: HTMLElement | undefined;
  #renderedIcon: string | undefined;

  constructor() {
    super();
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'kpzi-fab-menu__item';
    button.tabIndex = -1;
    button.setAttribute('role', 'menuitem');
    button.setAttribute('part', 'item');

    const label = document.createElement('span');
    label.className = 'kpzi-fab-menu__label';
    label.setAttribute('part', 'label');
    label.append(document.createElement('slot'));

    const icon = document.createElement('span');
    icon.className = 'kpzi-fab-menu__icon';
    icon.setAttribute('part', 'icon');
    icon.setAttribute('aria-hidden', 'true');

    button.append(label, icon);
    this.renderRoot.append(button);
    this.#button = button;
    this.#icon = icon;
    this.updateAll();
  }

  /** Whitespace-collapsed text from the default slot; used as the action's default value. */
  get labelText(): string {
    return [...this.childNodes]
      .filter((node) => !(node instanceof Element && node.hasAttribute('slot')))
      .map((node) => node.textContent ?? '')
      .join('')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /** Focuses the inner native menuitem button. */
  override focus(options?: FocusOptions): void {
    this.#button.focus(options);
  }

  protected override update(): void {
    if (this.disabled) this.#button.setAttribute('aria-disabled', 'true');
    else this.#button.removeAttribute('aria-disabled');
    this.#syncIcon();
  }

  #syncIcon(): void {
    if (!this.icon) {
      this.#icon.replaceChildren();
      this.#icon.hidden = true;
      this.#renderedIcon = '';
      this.#iconNode = undefined;
      return;
    }

    let icon = this.#iconNode;
    if (!icon) {
      icon = document.createElement('kpzi-icon');
      icon.setAttribute('aria-hidden', 'true');
      this.#icon.append(icon);
      this.#iconNode = icon;
    }
    if (this.#renderedIcon !== this.icon) {
      icon.setAttribute('name', this.icon);
      this.#renderedIcon = this.icon;
    }
    this.#icon.hidden = false;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-fab-menu-item': KpziFabMenuItem;
  }
}
