import { KpziElement, bool, num, oneOf, str } from '../../core';
import { TOP_APP_BAR_VARIANTS, topAppBarHostStyles, topAppBarStyles } from './kpzi-top-app-bar.css';

export type KpziTopAppBarVariant = (typeof TOP_APP_BAR_VARIANTS)[number];

export const KPZI_TOP_APP_BAR_DEFAULT_VARIANT: KpziTopAppBarVariant = 'small';

/**
 * The public attribute/property API of `<kpzi-top-app-bar>`. Each key is a reflecting property; its attribute
 * is the kebab-case form. The React adapter props and the JSX attribute types are derived from this
 * object, so add or change props here only.
 *
 * TODO: replace the placeholder with the real API agreed in the component proposal.
 */
export const topAppBarProps = {
  /** `small` places the title at the inline start; `center-aligned` centres it between the slots. */
  variant: oneOf(TOP_APP_BAR_VARIANTS, 'small'),
  /** Applies the raised surface while content is scrolled under the bar. */
  scrolled: bool(),
  /** Id of a scrolling element whose top sentinel controls `scrolled`. */
  scrollTarget: str(),
  /** Heading level for the title, clamped to 1–6. */
  headingLevel: num(1),
};

/**
 * `<kpzi-top-app-bar>`.
 *
 * Visuals come from the HTML/CSS layer (`top-app-bar.css`): the inner element carries the same
 * `.kpzi-top-app-bar` classes as plain HTML and the shadow root adopts that stylesheet. This class adds
 * behaviour only.
 *
 * The title is a real heading and navigation/actions are named slots. Optional `scroll-target`
 * observes a sentinel in that scrolling element; otherwise the app owns the `scrolled` state.
 * @slot - The title text or phrasing content.
 * @slot navigation - One menu or back control.
 * @slot actions - Up to three actions, plus an overflow menu.
 * @csspart top-app-bar - The inner native `<div>`; use a native `<header>` in the HTML/CSS layer
 * when the bar is the page header.
 */
export class KpziTopAppBar extends KpziElement({
  props: topAppBarProps,
  styles: [topAppBarStyles, topAppBarHostStyles],
  shadow: { mode: 'open' },
}) {
  readonly #inner: HTMLElement;
  #title: HTMLElement;
  readonly #sentinel = document.createElement('span');
  #observer: IntersectionObserver | undefined;
  #observedTarget: HTMLElement | undefined;

  constructor() {
    super();
    // A custom element cannot know whether it is the page header. Keep the component neutral so
    // it does not create duplicate banner landmarks when several bars appear in a Storybook page;
    // plain HTML consumers choose `<header>` when the context calls for that landmark.
    const inner = document.createElement('div');
    inner.className = 'kpzi-top-app-bar';
    inner.setAttribute('part', 'top-app-bar');
    const navigation = document.createElement('div');
    navigation.className = 'kpzi-top-app-bar__navigation';
    const navigationSlot = document.createElement('slot');
    navigationSlot.name = 'navigation';
    navigation.append(navigationSlot);
    const title = document.createElement('h1');
    title.className = 'kpzi-top-app-bar__title';
    title.append(document.createElement('slot'));
    this.#title = title;
    const actions = document.createElement('div');
    actions.className = 'kpzi-top-app-bar__actions';
    const actionsSlot = document.createElement('slot');
    actionsSlot.name = 'actions';
    actions.append(actionsSlot);
    inner.append(navigation, title, actions);
    this.renderRoot.append(inner);
    this.#inner = inner;
    this.#sentinel.setAttribute('aria-hidden', 'true');
    this.#sentinel.style.cssText = 'display:block;inline-size:1px;block-size:1px;';
    this.updateAll();
  }

  connectedCallback(): void {
    this.#syncScrollTarget();
  }

  disconnectedCallback(): void {
    this.#observer?.disconnect();
    this.#observer = undefined;
    this.#observedTarget = undefined;
  }

  /** Writes the current state into the shadow DOM. */
  protected override update(): void {
    // The same classes plain-HTML users put on a native <header> (HTML/CSS layer). The bare
    // block is the default; the explicit default modifier is accepted too, as for Button.
    this.#inner.className = `kpzi-top-app-bar kpzi-top-app-bar--${this.variant}${this.scrolled ? ' kpzi-top-app-bar--scrolled' : ''}`;
    const level = Math.min(6, Math.max(1, Math.round(this.headingLevel || 1)));
    if (this.#title.localName !== `h${level}`) {
      const replacement = document.createElement(`h${level}`);
      replacement.className = 'kpzi-top-app-bar__title';
      replacement.append(document.createElement('slot'));
      this.#title.replaceWith(replacement);
      this.#title = replacement;
    }
    this.#title.className = 'kpzi-top-app-bar__title';
    this.#syncScrollTarget();
  }

  #syncScrollTarget(): void {
    const target = this.scrollTarget
      ? this.ownerDocument.getElementById(this.scrollTarget)
      : undefined;
    if (target === this.#observedTarget) return;
    this.#observer?.disconnect();
    this.#observer = undefined;
    this.#observedTarget = target instanceof HTMLElement ? target : undefined;
    if (!this.#observedTarget || typeof IntersectionObserver === 'undefined') return;
    this.#observedTarget.prepend(this.#sentinel);
    this.#observer = new IntersectionObserver(
      ([entry]) => {
        this.scrolled = !entry.isIntersecting;
      },
      { root: this.#observedTarget, threshold: 0 },
    );
    this.#observer.observe(this.#sentinel);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-top-app-bar': KpziTopAppBar;
  }
}
