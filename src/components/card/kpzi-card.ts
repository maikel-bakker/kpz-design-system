import { KpziElement, bool, oneOf, str } from '../../core';
import { CARD_VARIANTS, cardHostStyles, cardStyles } from './kpzi-card.css';

export type KpziCardVariant = (typeof CARD_VARIANTS)[number];

export const KPZI_CARD_DEFAULT_VARIANT: KpziCardVariant = 'outlined';

/**
 * The public attribute/property API of `<kpzi-card>`. Each key is a reflecting property; its attribute
 * is the kebab-case form. The React adapter props and the JSX attribute types are derived from this
 * object, so add or change props here only.
 *
 */
export const cardProps = {
  /** Visual treatment. Invalid values fall back to `outlined`. */
  variant: oneOf(CARD_VARIANTS, KPZI_CARD_DEFAULT_VARIANT),
  /** Makes the headline a stretched primary link and leaves slotted actions independent. */
  href: str(),
  /** Prevents navigation for an interactive card. */
  disabled: bool(),
};

/**
 * `<kpzi-card>`.
 *
 * Visuals come from the HTML/CSS layer (`card.css`): the inner element carries the same
 * `.kpzi-card` classes as plain HTML and the shadow root adopts that stylesheet. This class adds
 * behaviour only.
 *
 * @slot media - Optional full-bleed media at the block start.
 * @slot headline - The short primary heading and accessible link name.
 * @slot subhead - Optional supporting text.
 * @slot - Card body content.
 * @slot actions - Optional independent secondary actions.
 * @csspart card - The inner native `<article>`.
 * @csspart link - The stretched primary link when `href` is set.
 */
export class KpziCard extends KpziElement({
  props: cardProps,
  styles: [cardStyles, cardHostStyles],
  shadow: { mode: 'open' },
}) {
  readonly #inner: HTMLElement;
  readonly #media: HTMLDivElement;
  readonly #header: HTMLDivElement;
  readonly #headline: HTMLHeadingElement;
  readonly #link: HTMLAnchorElement;
  readonly #subhead: HTMLDivElement;
  readonly #body: HTMLDivElement;
  readonly #actions: HTMLDivElement;

  constructor() {
    super();
    const inner = document.createElement('article');
    inner.className = 'kpzi-card';
    inner.setAttribute('part', 'card');

    const media = document.createElement('div');
    media.className = 'kpzi-card__media';
    const mediaSlot = document.createElement('slot');
    mediaSlot.name = 'media';
    media.append(mediaSlot);

    const header = document.createElement('div');
    header.className = 'kpzi-card__header';
    const headline = document.createElement('h3');
    headline.className = 'kpzi-card__headline';
    const link = document.createElement('a');
    link.className = 'kpzi-card__link';
    link.setAttribute('part', 'link');
    const headlineSlot = document.createElement('slot');
    headlineSlot.name = 'headline';
    link.append(headlineSlot);
    headline.append(link);
    const subhead = document.createElement('div');
    subhead.className = 'kpzi-card__subhead';
    const subheadSlot = document.createElement('slot');
    subheadSlot.name = 'subhead';
    subhead.append(subheadSlot);
    header.append(headline, subhead);

    const body = document.createElement('div');
    body.className = 'kpzi-card__body';
    body.append(document.createElement('slot'));

    const actions = document.createElement('div');
    actions.className = 'kpzi-card__actions';
    const actionsSlot = document.createElement('slot');
    actionsSlot.name = 'actions';
    actions.append(actionsSlot);

    inner.append(media, header, body, actions);
    this.renderRoot.append(inner);
    this.#inner = inner;
    this.#media = media;
    this.#header = header;
    this.#headline = headline;
    this.#link = link;
    this.#subhead = subhead;
    this.#body = body;
    this.#actions = actions;
    this.addEventListener('click', this.#onClickCapture, { capture: true });
    this.updateAll();
  }

  /** Writes the current state into the shadow DOM. */
  protected override update(): void {
    // The same classes plain-HTML users put on a native <article> (HTML/CSS layer). The bare
    // block is the default; the explicit default modifier is accepted too, as for Button.
    this.#inner.className = `kpzi-card kpzi-card--${this.variant}${this.href ? ' kpzi-card--interactive' : ''}`;
    this.#inner.toggleAttribute('aria-disabled', this.disabled);
    if (this.href && !this.disabled) this.#link.href = this.href;
    else this.#link.removeAttribute('href');
    this.#link.tabIndex = this.href && !this.disabled ? 0 : -1;
    if (this.disabled) this.#link.setAttribute('aria-disabled', 'true');
    else this.#link.removeAttribute('aria-disabled');
    this.#media.hidden = !this.querySelector('[slot="media"]');
    this.#header.hidden = !this.querySelector('[slot="headline"], [slot="subhead"]');
    this.#headline.hidden = !this.querySelector('[slot="headline"]');
    this.#subhead.hidden = !this.querySelector('[slot="subhead"]');
    this.#body.hidden = !this.querySelector(':not([slot])');
    this.#actions.hidden = !this.querySelector('[slot="actions"]');
  }

  #onClickCapture = (event: MouseEvent): void => {
    const target = event
      .composedPath()
      .find((node): node is HTMLElement => node instanceof HTMLElement);
    if (this.disabled && target?.classList.contains('kpzi-card__link')) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    if (!this.href || this.disabled || !target) return;
    if (target.closest('a,button,input,select,textarea,[contenteditable="true"]')) return;
    event.stopImmediatePropagation();
    this.#link.click();
  };
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-card': KpziCard;
  }
}
