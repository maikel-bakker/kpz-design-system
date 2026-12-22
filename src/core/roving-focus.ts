export interface RovingFocusOptions<T extends HTMLElement> {
  /** Current items in their navigation order. */
  items: () => T[];
  orientation: 'horizontal' | 'vertical' | 'both';
  wrap?: boolean;
  homeEnd?: boolean;
  /** Skip disabled items by default; set false for widgets such as menus. */
  skipDisabled?: boolean;
  /** Additional items to skip. Hidden items are always skipped. */
  skip?: (item: T) => boolean;
  /** Focus and optionally select the target; return false to try the next item. */
  onMove: (item: T, index: number, event: KeyboardEvent) => boolean | void;
}

/** Shared keyboard navigation for composite widgets; selection remains with the widget. */
export class RovingFocusController<T extends HTMLElement> {
  constructor(private readonly options: RovingFocusOptions<T>) {}

  /** Set one item's tab stop without choosing which item the widget should remember. */
  setTabStop(item: T | undefined): void {
    for (const candidate of this.options.items()) candidate.tabIndex = candidate === item ? 0 : -1;
  }

  /** Handle a key originating in the current item; returns whether the key was handled. */
  handle(event: KeyboardEvent, current: T): boolean {
    if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return false;
    if (
      event
        .composedPath()
        .some(
          (node) =>
            node instanceof HTMLElement &&
            (node.isContentEditable ||
              node instanceof HTMLTextAreaElement ||
              node instanceof HTMLSelectElement ||
              (node instanceof HTMLInputElement &&
                !['button', 'checkbox', 'radio', 'range', 'submit', 'reset'].includes(node.type))),
        )
    )
      return false;

    const items = this.options.items();
    const start = items.indexOf(current);
    if (start < 0) return false;
    const horizontal = event.key === 'ArrowLeft' || event.key === 'ArrowRight';
    const vertical = event.key === 'ArrowUp' || event.key === 'ArrowDown';
    const edge = event.key === 'Home' || event.key === 'End';
    if (!(
      (horizontal && this.options.orientation !== 'vertical') ||
      (vertical && this.options.orientation !== 'horizontal') ||
      (edge && this.options.homeEnd !== false)
    ))
      return false;

    event.preventDefault();
    const rtl = horizontal && getComputedStyle(current).direction === 'rtl';
    let step = event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1;
    if (rtl) step *= -1;
    if (edge) step = event.key === 'Home' ? 1 : -1;
    let index = edge ? (step === 1 ? 0 : items.length - 1) : start + step;
    const limit = edge ? items.length : items.length - 1;
    for (let count = 0; count < limit; count++, index += step) {
      if (this.options.wrap === false && (index < 0 || index >= items.length)) break;
      index = ((index % items.length) + items.length) % items.length;
      const item = items[index];
      if (
        item.hidden ||
        !item.getClientRects().length ||
        getComputedStyle(item).visibility !== 'visible' ||
        (this.options.skipDisabled !== false &&
          (item.matches(':disabled') ||
            item.hasAttribute('disabled') ||
            item.getAttribute('aria-disabled') === 'true')) ||
        this.options.skip?.(item)
      )
        continue;
      if (this.options.onMove(item, index, event) !== false) break;
    }
    return true;
  }
}
