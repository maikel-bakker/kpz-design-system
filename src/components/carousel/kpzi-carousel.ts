import { KpziElement, oneOf, str } from '../../core';
import { CAROUSEL_VARIANTS, carouselHostStyles, carouselStyles } from './kpzi-carousel.css';

export type KpziCarouselVariant = (typeof CAROUSEL_VARIANTS)[number];

export const KPZI_CAROUSEL_DEFAULT_VARIANT: KpziCarouselVariant = 'multi-browse';

/**
 * The public attribute/property API of `<kpzi-carousel>`. Each key is a reflecting property; its
 * attribute is the kebab-case form. The React adapter props and JSX attribute types are derived
 * from this object.
 */
export const carouselProps = {
  /** Visual layout: resizing multi-browse items or equal-width uncontained items. */
  variant: oneOf(CAROUSEL_VARIANTS, KPZI_CAROUSEL_DEFAULT_VARIANT),
  /** Required accessible name for the carousel region. */
  label: str(),
  /** Localised accessible name of the previous-item button. */
  previousLabel: str('Previous item'),
  /** Localised accessible name of the next-item button. */
  nextLabel: str('Next item'),
};

const ITEM_CLASS = 'kpzi-carousel__item';
const ITEM_SIZE_CLASSES = [
  `${ITEM_CLASS}--large`,
  `${ITEM_CLASS}--medium`,
  `${ITEM_CLASS}--small`,
  `${ITEM_CLASS}--uncontained`,
] as const;

/**
 * `<kpzi-carousel>`: a named region around a native, scroll-snapped list. It never advances by
 * itself; its previous and next buttons scroll one item at a time.
 *
 * Visuals come from the HTML/CSS layer (`carousel.css`). The default slot accepts native `<li>`
 * items, and the shadow root adopts the same stylesheet used by the plain HTML/CSS layer.
 *
 * @slot - Native `<li>` items. Put links, buttons or other meaningful content inside each item.
 * @attr label - Required accessible name for the region.
 * @attr variant - `multi-browse` (default) or `uncontained`.
 * @attr previous-label - Localised accessible name for the previous-item button.
 * @attr next-label - Localised accessible name for the next-item button.
 * @csspart carousel - The inner native `<section>`.
 * @csspart list - The inner native `<ul>`.
 * @csspart previous-button - The native previous-item `<button>`.
 * @csspart next-button - The native next-item `<button>`.
 */
export class KpziCarousel extends KpziElement({
  props: carouselProps,
  styles: [carouselStyles, carouselHostStyles],
  shadow: { mode: 'open' },
}) {
  readonly #inner: HTMLElement;
  readonly #items: HTMLUListElement;
  readonly #slot: HTMLSlotElement;
  readonly #previous: HTMLButtonElement;
  readonly #next: HTMLButtonElement;
  readonly #mutationObserver = new MutationObserver(() => this.#syncItems());
  readonly #resizeObserver = new ResizeObserver(() => this.#scheduleSync());
  #frame = 0;
  #alignmentFrame = 0;
  #scrollEndTimer = 0;
  #isScrolling = false;
  #isProgrammaticScroll = false;
  #needsAlignmentCorrection = false;
  #navigationIndex: number | null = null;
  #restoreScrollStylesAfterScroll = false;
  #warnedMissingLabel = false;

  constructor() {
    super();
    const inner = document.createElement('section');
    inner.className = 'kpzi-carousel';
    inner.setAttribute('part', 'carousel');

    const items = document.createElement('ul');
    items.className = 'kpzi-carousel__items';
    items.setAttribute('part', 'list');
    items.tabIndex = 0;
    const slot = document.createElement('slot');
    items.append(slot);

    const controls = document.createElement('div');
    controls.className = 'kpzi-carousel__controls';

    const previous = this.#createButton('previous-button', 'previous');
    const next = this.#createButton('next-button', 'next');
    controls.append(previous, next);
    inner.append(items, controls);
    this.renderRoot.append(inner);

    this.#inner = inner;
    this.#items = items;
    this.#slot = slot;
    this.#previous = previous;
    this.#next = next;

    this.#previous.addEventListener('click', () => this.#scrollByItem(-1));
    this.#next.addEventListener('click', () => this.#scrollByItem(1));
    this.#items.addEventListener('scroll', this.#onListScroll, { passive: true });
    this.#items.addEventListener('scrollend', this.#onListScrollEnd);
    this.#items.addEventListener('keydown', this.#onListKeyDown);
    this.#slot.addEventListener('slotchange', () => this.#syncItems());
    this.addEventListener('focusin', this.#onFocusIn);
    this.updateAll();
  }

  connectedCallback(): void {
    this.#updateHostSemantics();
    this.#mutationObserver.observe(this, { childList: true });
    this.#resizeObserver.observe(this.#items);
    this.#syncItems();
    queueMicrotask(() => {
      if (this.#warnedMissingLabel || !this.isConnected || this.label.trim()) return;
      this.#warnedMissingLabel = true;
      console.warn(
        '<kpzi-carousel>: missing `label`. A carousel region needs an accessible name.',
        this,
      );
    });
  }

  disconnectedCallback(): void {
    this.#mutationObserver.disconnect();
    this.#resizeObserver.disconnect();
    if (this.#frame) cancelAnimationFrame(this.#frame);
    if (this.#alignmentFrame) cancelAnimationFrame(this.#alignmentFrame);
    if (this.#scrollEndTimer) window.clearTimeout(this.#scrollEndTimer);
    this.#alignmentFrame = 0;
    this.#needsAlignmentCorrection = false;
    this.#scrollEndTimer = 0;
    this.#isScrolling = false;
    this.#isProgrammaticScroll = false;
    this.#navigationIndex = null;
    this.#restoreScrollStyles();
  }

  /** Updates layout, translated button names and the region's accessible name. */
  protected override update(): void {
    this.#inner.className = `kpzi-carousel kpzi-carousel--${this.variant}`;
    if (this.isConnected) this.#updateHostSemantics();
    this.#previous.setAttribute('aria-label', this.previousLabel || 'Previous item');
    this.#next.setAttribute('aria-label', this.nextLabel || 'Next item');
    this.#syncItems();
  }

  #updateHostSemantics(): void {
    this.setAttribute('role', 'region');
    if (this.label.trim()) this.setAttribute('aria-label', this.label.trim());
    else this.removeAttribute('aria-label');
  }

  #createButton(part: string, direction: 'previous' | 'next'): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'kpzi-carousel__button';
    button.setAttribute('part', part);

    const icon = document.createElement('kpzi-icon');
    icon.setAttribute('name', 'chevron-forward');
    icon.className = `kpzi-carousel__icon${direction === 'previous' ? ' kpzi-carousel__icon--previous' : ''}`;
    button.append(icon);
    return button;
  }

  #getItems(): HTMLLIElement[] {
    return [...this.children].filter((child): child is HTMLLIElement => child.localName === 'li');
  }

  #syncItems(): void {
    const items = this.#getItems();
    items.forEach((item) => {
      item.classList.add(ITEM_CLASS);
      for (const sizeClass of ITEM_SIZE_CLASSES) item.classList.remove(sizeClass);
      if (this.variant === 'uncontained') item.classList.add(`${ITEM_CLASS}--uncontained`);
    });

    this.#resizeObserver.disconnect();
    if (this.isConnected) {
      this.#resizeObserver.observe(this.#items);
      for (const item of items) this.#resizeObserver.observe(item);
      this.#syncLayout();
    }

    this.#scheduleSync();
  }

  #activeIndex(): number {
    const items = this.#getItems();
    if (items.length === 0) return -1;
    const listRect = this.#items.getBoundingClientRect();
    const direction = getComputedStyle(this.#items).direction;
    const styles = getComputedStyle(this.#items);
    const padding = Number.parseFloat(styles.scrollPaddingInlineStart) || 0;
    const inlineStart = direction === 'rtl' ? listRect.right - padding : listRect.left + padding;

    return items.reduce(
      (closest, item, index) => {
        const rect = item.getBoundingClientRect();
        const itemStart = direction === 'rtl' ? rect.right : rect.left;
        const distance = Math.abs(itemStart - inlineStart);
        return distance < closest.distance ? { index, distance } : closest;
      },
      { index: 0, distance: Number.POSITIVE_INFINITY },
    ).index;
  }

  #atStart(activeIndex: number): boolean {
    return activeIndex <= 0;
  }

  #atEnd(activeIndex: number): boolean {
    const items = this.#getItems();
    const last = items[items.length - 1];
    if (!last || activeIndex >= items.length - 1) return true;
    const listRect = this.#items.getBoundingClientRect();
    const padding = Number.parseFloat(getComputedStyle(this.#items).scrollPaddingInlineEnd) || 0;
    const itemRect = last.getBoundingClientRect();
    const rtl = getComputedStyle(this.#items).direction === 'rtl';
    return rtl
      ? itemRect.left >= listRect.left + padding - 1
      : itemRect.right <= listRect.right - padding + 1;
  }

  #syncLayout(): void {
    const items = this.#getItems();
    const activeIndex = this.#navigationIndex ?? this.#activeIndex();
    if (this.variant === 'multi-browse' && !this.#isScrolling) {
      items.forEach((item, index) => {
        const size =
          index === activeIndex ? 'large' : index === activeIndex + 1 ? 'medium' : 'small';
        for (const sizeClass of ITEM_SIZE_CLASSES) item.classList.remove(sizeClass);
        item.classList.add(`${ITEM_CLASS}--${size}`);
      });
    }

    this.#previous.disabled = activeIndex < 0 || this.#atStart(activeIndex);
    this.#next.disabled = activeIndex < 0 || this.#atEnd(activeIndex);
  }

  #scheduleSync = (): void => {
    if (this.#frame) return;
    this.#frame = requestAnimationFrame(() => {
      this.#frame = 0;
      this.#syncLayout();
    });
  };

  #onListScroll = (): void => {
    if (!this.#isProgrammaticScroll && !this.#needsAlignmentCorrection) {
      this.#navigationIndex = null;
    }
    this.#isScrolling = true;
    this.#scheduleSync();
    window.clearTimeout(this.#scrollEndTimer);
    this.#scrollEndTimer = window.setTimeout(this.#onListScrollEnd, 150);
  };

  #onListScrollEnd = (): void => {
    window.clearTimeout(this.#scrollEndTimer);
    this.#scrollEndTimer = 0;
    this.#isScrolling = false;
    this.#isProgrammaticScroll = false;
    this.#restoreScrollStyles();
    this.#scheduleSync();
    this.#scheduleAlignmentCorrection();
  };

  #onListKeyDown = (event: KeyboardEvent): void => {
    if (event.target !== this.#items) return;
    const rtl = getComputedStyle(this.#items).direction === 'rtl';
    const step =
      event.key === 'ArrowRight' ? (rtl ? -1 : 1) : event.key === 'ArrowLeft' ? (rtl ? 1 : -1) : 0;
    if (!step) return;
    event.preventDefault();
    this.#scrollByItem(step);
  };

  #scrollItemIntoView(
    item: HTMLLIElement,
    alignment: 'start' | 'nearest',
    correctAfterLayout = true,
  ): void {
    const index = this.#getItems().indexOf(item);
    if (index >= 0) this.#navigationIndex = index;
    if (correctAfterLayout) this.#needsAlignmentCorrection = true;
    const listRect = this.#items.getBoundingClientRect();
    const itemRect = item.getBoundingClientRect();
    const styles = getComputedStyle(this.#items);
    const rtl = styles.direction === 'rtl';
    const paddingStart = Number.parseFloat(styles.scrollPaddingInlineStart) || 0;
    const paddingEnd = Number.parseFloat(styles.scrollPaddingInlineEnd) || 0;
    const start = rtl ? listRect.right - paddingStart : listRect.left + paddingStart;
    const end = rtl ? listRect.left + paddingEnd : listRect.right - paddingEnd;
    let offset = 0;

    if (alignment === 'start') {
      offset = rtl ? itemRect.right - start : itemRect.left - start;
    } else if (rtl) {
      if (itemRect.right > start) offset = itemRect.right - start;
      else if (itemRect.left < end) offset = itemRect.left - end;
    } else if (itemRect.left < start) {
      offset = itemRect.left - start;
    } else if (itemRect.right > end) {
      offset = itemRect.right - end;
    }

    if (Math.abs(offset) < 1) {
      this.#scheduleSync();
      if (correctAfterLayout) this.#scheduleAlignmentCorrection();
      return;
    }
    const previousScrollLeft = this.#items.scrollLeft;
    this.#isProgrammaticScroll = true;
    this.#restoreScrollStylesAfterScroll = true;
    this.#items.style.scrollSnapType = 'none';
    this.#items.style.scrollBehavior = 'auto';
    this.#items.scrollLeft += offset;
    if (Math.abs(this.#items.scrollLeft - previousScrollLeft) < 1) {
      this.#isProgrammaticScroll = false;
      this.#restoreScrollStyles();
      this.#scheduleAlignmentCorrection();
    }
  }

  #scheduleAlignmentCorrection = (): void => {
    if (!this.#needsAlignmentCorrection || this.#alignmentFrame) return;
    this.#alignmentFrame = requestAnimationFrame(() => {
      this.#alignmentFrame = 0;
      if (!this.#needsAlignmentCorrection || !this.isConnected) return;
      if (
        this.#getItems().some((item) =>
          item.getAnimations().some((animation) => animation.playState === 'running'),
        )
      ) {
        this.#scheduleAlignmentCorrection();
        return;
      }

      const item = this.#getItems()[this.#navigationIndex ?? -1];
      this.#needsAlignmentCorrection = false;
      if (item) this.#scrollItemIntoView(item, 'start', false);
    });
  };

  #restoreScrollStyles(): void {
    if (!this.#restoreScrollStylesAfterScroll) return;
    this.#items.style.removeProperty('scroll-snap-type');
    this.#items.style.removeProperty('scroll-behavior');
    this.#restoreScrollStylesAfterScroll = false;
  }

  #scrollByItem(step: -1 | 1): void {
    const items = this.#getItems();
    const target = (this.#navigationIndex ?? this.#activeIndex()) + step;
    if (target < 0 || target >= items.length) return;
    this.#scrollItemIntoView(items[target], 'start');
  }

  #onFocusIn = (event: FocusEvent): void => {
    const item = this.#getItems().find((candidate) => event.composedPath().includes(candidate));
    if (!item) return;
    this.#scrollItemIntoView(item, 'nearest');
  };
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-carousel': KpziCarousel;
  }
}
