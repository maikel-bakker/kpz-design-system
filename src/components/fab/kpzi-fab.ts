import { KpziElement, bool, oneOf, str } from '../../core';
import '../icon/index';
import { FAB_SIZES, FAB_VARIANTS, fabHostStyles, fabStyles } from './kpzi-fab.css';

export type KpziFabVariant = (typeof FAB_VARIANTS)[number];
export type KpziFabSize = (typeof FAB_SIZES)[number];

export const KPZI_FAB_DEFAULT_VARIANT: KpziFabVariant = 'subtle';
export const KPZI_FAB_DEFAULT_SIZE: KpziFabSize = 'default';

/** Public API for `<kpzi-fab>`. */
export const fabProps = {
  /** Accessible name, also shown when `extended` is set. */
  label: str(),
  /** Registered KPZI icon name, rendered decoratively inside the button. */
  icon: str(),
  /** Subtle action-subtle container (default) or strong action container. */
  variant: oneOf(FAB_VARIANTS, KPZI_FAB_DEFAULT_VARIANT),
  /** Default (56px), medium (80px) or large (96px). */
  size: oneOf(FAB_SIZES, KPZI_FAB_DEFAULT_SIZE),
  /** Shows the label beside the icon. The accessible name never changes while shrinking. */
  extended: bool(),
  /** Id of a scroll container whose top sentinel drives shrinking. */
  scrollTarget: str(),
  /** Disables activation. */
  disabled: bool(),
};

/**
 * A single prominent action floating above page content. `scroll-target` is the id of a scrolling
 * element whose top sentinel drives shrinking; applications may also set `extended` directly.
 * Positioning is owned by the application, never by the component.
 *
 * @slot icon - Optional custom icon content when `icon` is not supplied.
 * @csspart button - The inner native button.
 * @fires click - Native click, suppressed while disabled.
 */
export class KpziFab extends KpziElement({
  props: fabProps,
  styles: [fabStyles, fabHostStyles],
  shadow: { mode: 'open', delegatesFocus: true },
}) {
  readonly #button: HTMLButtonElement;
  readonly #icon: HTMLSpanElement;
  readonly #label: HTMLSpanElement;
  #observer: IntersectionObserver | undefined;
  #sentinel: HTMLElement | undefined;
  #observedTarget: Element | undefined;
  #observedScrollTargetId: string | undefined;
  #iconNode: HTMLElement | HTMLSlotElement | undefined;
  #renderedIcon: string | undefined;
  #scrolled = false;
  #warnedMissingLabel = false;

  constructor() {
    super();
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('part', 'button');
    const icon = document.createElement('span');
    icon.className = 'kpzi-fab__icon';
    icon.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span');
    label.className = 'kpzi-fab__label';
    button.append(icon, label);
    this.renderRoot.append(button);
    this.#button = button;
    this.#icon = icon;
    this.#label = label;
    this.addEventListener('click', this.#onClickCapture, { capture: true });
    this.updateAll();
  }

  connectedCallback(): void {
    this.#warnMissingLabel();
    this.#observeScrollTarget();
  }

  disconnectedCallback(): void {
    this.#observer?.disconnect();
    this.#observer = undefined;
    if (this.#sentinel?.parentNode) this.#sentinel.parentNode.removeChild(this.#sentinel);
    this.#sentinel = undefined;
    this.#observedTarget = undefined;
    this.#observedScrollTargetId = undefined;
    this.#scrolled = false;
    this.#button.removeAttribute('data-shrunk');
  }

  protected override update(): void {
    if (this.isConnected && this.scrollTarget.trim() !== this.#observedScrollTargetId) {
      this.#observeScrollTarget();
    }
    const isShrunk = this.#scrolled && this.extended;
    if (isShrunk) this.#button.setAttribute('data-shrunk', 'true');
    else this.#button.removeAttribute('data-shrunk');
    const isExtended = this.extended && !isShrunk;
    this.#button.className = `kpzi-fab kpzi-fab--${this.variant} kpzi-fab--${this.size}${isExtended ? ' kpzi-fab--extended' : ''}`;
    this.#button.disabled = this.disabled;
    this.#button.setAttribute('aria-label', this.label.trim());
    this.#label.textContent = this.label;
    this.#label.hidden = !this.extended;
    this.#syncIcon();
    this.#warnMissingLabel();
  }

  #onClickCapture = (event: MouseEvent): void => {
    if (!this.disabled) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  };

  #warnMissingLabel(): void {
    queueMicrotask(() => {
      if (this.#warnedMissingLabel || !this.isConnected || this.label.trim()) return;
      this.#warnedMissingLabel = true;
      console.warn(
        '<kpzi-fab>: missing `label`. A FAB has no reliable accessible name without it.',
        this,
      );
    });
  }

  #syncIcon(): void {
    if (this.icon) {
      let icon: HTMLElement;
      if (this.#iconNode?.localName === 'kpzi-icon') {
        icon = this.#iconNode;
      } else {
        icon = document.createElement('kpzi-icon');
        icon.setAttribute('aria-hidden', 'true');
        this.#icon.replaceChildren(icon);
        this.#iconNode = icon;
      }
      if (this.#renderedIcon !== this.icon) {
        icon.setAttribute('name', this.icon);
        this.#renderedIcon = this.icon;
      }
      return;
    }

    if (this.#iconNode?.localName !== 'slot') {
      const slot = document.createElement('slot');
      slot.name = 'icon';
      this.#icon.replaceChildren(slot);
      this.#iconNode = slot;
    }
    this.#renderedIcon = this.icon;
  }

  #observeScrollTarget(): void {
    if (!this.isConnected || typeof IntersectionObserver === 'undefined') return;
    const id = this.scrollTarget.trim();
    const root = this.getRootNode() as Document | ShadowRoot;
    const target = id ? root.getElementById(id) : undefined;
    if (target === this.#observedTarget && id === this.#observedScrollTargetId) return;
    this.#scrolled = false;
    this.#button.removeAttribute('data-shrunk');
    this.#observer?.disconnect();
    if (this.#sentinel?.parentNode) this.#sentinel.parentNode.removeChild(this.#sentinel);
    this.#observer = undefined;
    this.#sentinel = undefined;
    this.#observedTarget = target ?? undefined;
    this.#observedScrollTargetId = id;
    if (!target) return;
    const sentinel = document.createElement('span');
    sentinel.setAttribute('aria-hidden', 'true');
    sentinel.style.cssText = 'display:block;inline-size:1px;block-size:1px;pointer-events:none;';
    target.prepend(sentinel);
    this.#sentinel = sentinel;
    this.#observer = new IntersectionObserver(
      ([entry]) => {
        this.#scrolled = !entry.isIntersecting;
        this.update();
      },
      { root: target, threshold: 0 },
    );
    this.#observer.observe(sentinel);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-fab': KpziFab;
  }
}
