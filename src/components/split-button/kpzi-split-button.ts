import { KpziElement, bool, oneOf, str } from '../../core';
import '../button/index';
import '../menu/index';
import {
  SPLIT_BUTTON_SIZES,
  SPLIT_BUTTON_VARIANTS,
  splitButtonHostStyles,
  splitButtonStyles,
} from './kpzi-split-button.css';
import type { KpziButton } from '../button/kpzi-button';
import type { KpziMenu } from '../menu/kpzi-menu';

export type KpziSplitButtonVariant = (typeof SPLIT_BUTTON_VARIANTS)[number];
export type KpziSplitButtonSize = (typeof SPLIT_BUTTON_SIZES)[number];

export const KPZI_SPLIT_BUTTON_DEFAULT_VARIANT: KpziSplitButtonVariant = 'primary';
export const KPZI_SPLIT_BUTTON_DEFAULT_SIZE: KpziSplitButtonSize = 'md';

/**
 * The public attribute/property API of `<kpzi-split-button>`. Each key is a reflecting property;
 * the attribute is the kebab-case form. The React adapter props and JSX attribute types are
 * derived from this object.
 */
export const splitButtonProps = {
  /** Visible label and accessible name of the primary action. Required. */
  label: str(),
  /** Accessible name of the menu button. Defaults to `More options for <label>`. */
  menuLabel: str(),
  /** Action weight, matching `<kpzi-button>`. Defaults to `primary`. */
  variant: oneOf(SPLIT_BUTTON_VARIANTS, KPZI_SPLIT_BUTTON_DEFAULT_VARIANT),
  /** Control size, matching `<kpzi-button>`. Defaults to `md`. */
  size: oneOf(SPLIT_BUTTON_SIZES, KPZI_SPLIT_BUTTON_DEFAULT_SIZE),
  /** Disables both controls and closes an open menu. */
  disabled: bool(),
};

/**
 * `<kpzi-split-button>`: a primary action next to a menu button for related alternatives.
 * The menu button delegates menu state, keyboard behavior and focus restoration to `<kpzi-menu>`.
 *
 * @slot - `<kpzi-menu-item>` elements and optional `<hr>` separators for the menu.
 * @csspart group - The visual group containing the two controls.
 * @csspart primary - The primary `<kpzi-button>` host.
 * @csspart primary-button - The primary button's inner native `<button>`.
 * @fires click - Bubbles from the primary action only.
 * @fires select - Bubbles from `<kpzi-menu>` when a menu action is selected.
 */
export class KpziSplitButton extends KpziElement({
  props: splitButtonProps,
  styles: [splitButtonStyles, splitButtonHostStyles],
  shadow: { mode: 'open' },
}) {
  readonly #group: HTMLDivElement;
  readonly #primary: KpziButton;
  readonly #menu: KpziMenu;
  readonly #menuButton: KpziButton;
  #warnedMissingLabel = false;

  constructor() {
    super();
    const group = document.createElement('div');
    group.className = 'kpzi-split-button';
    group.setAttribute('part', 'group');

    const primary = document.createElement('kpzi-button');
    primary.className = 'kpzi-split-button__primary';
    primary.setAttribute('part', 'primary');
    primary.setAttribute('exportparts', 'button:primary-button');

    const menu = document.createElement('kpzi-menu');
    const menuButton = document.createElement('kpzi-button');
    menuButton.className = 'kpzi-split-button__menu';

    const chevron = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    chevron.classList.add('kpzi-split-button__chevron');
    chevron.setAttribute('viewBox', '0 0 24 24');
    chevron.setAttribute('aria-hidden', 'true');
    chevron.setAttribute('focusable', 'false');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M7 10l5 5 5-5');
    chevron.append(path);
    menuButton.append(chevron);

    menuButton.slot = 'trigger';
    menu.append(menuButton, document.createElement('slot'));
    group.append(primary, menu);
    this.renderRoot.append(group);

    this.#group = group;
    this.#primary = primary;
    this.#menu = menu;
    this.#menuButton = menuButton;
    this.updateAll();
  }

  connectedCallback(): void {
    this.#warnMissingLabel();
  }

  /** Writes the current component state into its composed button and menu. */
  protected override update(): void {
    this.#group.className = 'kpzi-split-button';
    this.#primary.textContent = this.label;
    this.#primary.variant = this.variant;
    this.#primary.size = this.size;
    this.#primary.disabled = this.disabled;

    this.#menuButton.label = this.menuLabel.trim() || `More options for ${this.label.trim()}`;
    this.#menu.label = this.#menuButton.label;
    this.#menuButton.variant = this.variant;
    this.#menuButton.size = this.size;
    this.#menuButton.disabled = this.disabled;

    if (this.disabled && this.#menu.open) this.#menu.hide(false);
    this.#warnMissingLabel();
  }

  #warnMissingLabel(): void {
    queueMicrotask(() => {
      if (this.#warnedMissingLabel || !this.isConnected || this.label.trim()) return;
      this.#warnedMissingLabel = true;
      console.warn(
        '<kpzi-split-button>: missing `label`. The primary action needs a visible accessible name.',
        this,
      );
    });
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-split-button': KpziSplitButton;
  }
}
