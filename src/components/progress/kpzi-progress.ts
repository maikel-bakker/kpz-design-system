import { KpziElement, num, oneOf, str } from '../../core';
import {
  PROGRESS_SHAPES,
  PROGRESS_SIZES,
  progressHostStyles,
  progressStyles,
} from './kpzi-progress.css';

export type KpziProgressShape = (typeof PROGRESS_SHAPES)[number];
export type KpziProgressSize = (typeof PROGRESS_SIZES)[number];

export const KPZI_PROGRESS_DEFAULT_SHAPE: KpziProgressShape = 'linear';
export const KPZI_PROGRESS_DEFAULT_SIZE: KpziProgressSize = 'md';

/** The public attribute/property API of `<kpzi-progress>`. */
export const progressProps = {
  /** Current progress. Absent or null makes the indicator indeterminate. */
  value: num(null),
  /** The endpoint of a determinate progress range. Defaults to 1. */
  max: num(1),
  /** The visual shape. */
  shape: oneOf(PROGRESS_SHAPES, KPZI_PROGRESS_DEFAULT_SHAPE),
  /** Circular size; ignored for linear progress. */
  size: oneOf(PROGRESS_SIZES, KPZI_PROGRESS_DEFAULT_SIZE),
  /** Accessible name. Required; host aria-label is not forwarded. */
  label: str(),
  /** Human-readable value announced by assistive technology instead of the number. */
  valueText: str(),
};

/**
 * `<kpzi-progress>` shows determinate or indeterminate work in a linear or circular shape.
 * It wraps a native `<progress>` so its progressbar semantics are retained.
 * @csspart progress - The inner native `<progress>`.
 */
export class KpziProgress extends KpziElement({
  props: progressProps,
  styles: [progressStyles, progressHostStyles],
  shadow: { mode: 'open' },
}) {
  readonly #inner: HTMLProgressElement;
  #warnedMissingLabel = false;

  constructor() {
    super();
    const inner = document.createElement('progress');
    inner.className = 'kpzi-progress';
    inner.setAttribute('part', 'progress');
    this.renderRoot.append(inner);
    this.#inner = inner;
    this.updateAll();
  }

  protected override update(): void {
    const classes = ['kpzi-progress', `kpzi-progress--${this.shape}`];
    if (this.shape === 'circular') classes.push(`kpzi-progress--${this.size}`);
    this.#inner.className = classes.join(' ');

    const max = this.max > 0 ? this.max : 1;
    this.#inner.max = max;
    if (this.value === null) {
      this.#inner.removeAttribute('value');
      this.#inner.style.removeProperty('--kpzi-progress-value');
    } else {
      const value = Math.min(Math.max(this.value, 0), max);
      this.#inner.value = value;
      this.#inner.style.setProperty('--kpzi-progress-value', String(value / max));
    }

    if (this.label) this.#inner.setAttribute('aria-label', this.label);
    else this.#inner.removeAttribute('aria-label');
    this.#warnMissingLabel();
    if (this.valueText) this.#inner.setAttribute('aria-valuetext', this.valueText);
    else this.#inner.removeAttribute('aria-valuetext');
  }

  connectedCallback(): void {
    this.#warnMissingLabel();
  }

  /** Checks once the element is in the page and its creator had the chance to set the label. */
  #warnMissingLabel(): void {
    queueMicrotask(() => {
      if (this.#warnedMissingLabel || !this.isConnected || this.label) return;
      this.#warnedMissingLabel = true;
      console.warn('<kpzi-progress> needs a `label` for an accessible name.', this);
    });
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-progress': KpziProgress;
  }
}
