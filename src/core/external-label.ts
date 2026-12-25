/**
 * External labels for KPZI form controls: a `<label for>` (or a wrapping `<label>`) in the page.
 *
 * The browser associates such a label with the host, but the control people use is in the host's
 * shadow root, so by itself the label neither names it nor activates it. This class does both, as
 * for a native control:
 *
 * - **Name.** The label's text is copied into the shadow root, and `aria-labelledby` names the
 *   control by it and the component's own visible label, in that order. Without an own label the
 *   text goes in `aria-label`: axe reports a name that comes from hidden content only
 *   (`label-title-only`). An `aria-label` the component set itself (the `label` prop of a
 *   checkbox, radio or switch) wins, as natively.
 * - **Click.** The browser passes a click on the label on to the host; `activate` passes it on to
 *   the control.
 *
 * Label text, `for` and `id` changes, and labels added or removed later, are followed with one
 * mutation observer per document or shadow root, shared by every control in it.
 */

export interface ExternalLabelOptions {
  /** The host's `ElementInternals`. The host must be `formAssociated`. */
  internals: ElementInternals;
  /** What a click on an external label does. */
  activate: () => void;
  /**
   * Take the click over: `activate` clicks the inner control, and the host's listeners see that
   * click only, not the one from the label too.
   */
  takesClick?: boolean;
  /** The element to name with `aria-labelledby`. Leave out to use `text` in `onChange` instead. */
  target?: HTMLElement;
  /** The component's own visible label, part of the name too. Hidden while it is empty. */
  own?: HTMLElement;
  /** Called after `text` changed. */
  onChange?: () => void;
}

interface RootLabels {
  readonly observer: MutationObserver;
  readonly controls: Map<HTMLElement, ExternalLabel>;
}

const roots = new WeakMap<Node, RootLabels>();
let ids = 0;

const isLabelOrHasOne = (node: Node): boolean =>
  node instanceof Element && (node.localName === 'label' || node.querySelector('label') !== null);

/** Whether a change in the page can change which labels a control has, or their text. */
const affectsLabels = (record: MutationRecord): boolean => {
  if (record.type === 'attributes') return true;
  const parent = record.target instanceof Element ? record.target : record.target.parentElement;
  if (parent?.closest('label')) return true;
  return [...record.addedNodes, ...record.removedNodes].some(isLabelOrHasOne);
};

const follow = (host: HTMLElement, label: ExternalLabel): void => {
  const root = host.getRootNode();
  let entry = roots.get(root);
  if (!entry) {
    const controls = new Map<HTMLElement, ExternalLabel>();
    const observer = new MutationObserver((records) => {
      // A control that left the root did so in a mutation of the root, so this sees each of them.
      if (records.some((record) => record.removedNodes.length > 0)) {
        for (const control of controls.keys()) {
          if (control.getRootNode() !== root) controls.delete(control);
        }
        if (controls.size === 0) {
          observer.disconnect();
          roots.delete(root);
          return;
        }
      }
      if (records.some(affectsLabels)) for (const control of controls.values()) control.refresh();
    });
    observer.observe(root, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['for', 'id'],
    });
    entry = { observer, controls };
    roots.set(root, entry);
  }
  entry.controls.set(host, label);
};

/** The label's text without the control it wraps, and without what is hidden from everyone. */
const textOf = (node: Node, host: HTMLElement): string => {
  if (node.nodeType === Node.TEXT_NODE) return node.nodeValue ?? '';
  if (!(node instanceof Element) || node === host) return '';
  if (node.matches('[hidden], [aria-hidden="true"], script, style, template')) return '';
  return [...node.childNodes].map((child) => textOf(child, host)).join('');
};

export class ExternalLabel {
  readonly #host: HTMLElement;
  readonly #options: ExternalLabelOptions;
  #copy: HTMLSpanElement | undefined;
  #text = '';
  /** The `aria-label` this class put on the target, to tell it from the component's. */
  #given: string | null = null;

  constructor(host: HTMLElement, options: ExternalLabelOptions) {
    this.#host = host;
    this.#options = options;
    const { own } = options;
    if (own) own.id ||= `kpzi-own-label-${++ids}`;
    own?.querySelector('slot')?.addEventListener('slotchange', () => this.sync());
    // Capture on the host runs before any other listener on it.
    host.addEventListener('click', this.#onClick, { capture: true });
  }

  /** The text of every external label; empty when there is none. */
  get text(): string {
    return this.#text;
  }

  /** Call from the host's `connectedCallback`. */
  connected(): void {
    follow(this.#host, this);
    this.refresh();
  }

  /** Reads the labels again. */
  refresh(): void {
    const text = [...this.#options.internals.labels]
      .map((label) => textOf(label, this.#host).replace(/\s+/g, ' ').trim())
      .filter(Boolean)
      .join(' ');
    if (text === this.#text) return;
    this.#text = text;
    this.sync();
    this.#options.onChange?.();
  }

  /** Names the target. Call it after a render that changed the own label or `aria-label`. */
  sync(): void {
    const { target, own } = this.#options;
    const slot = own?.querySelector('slot');
    const hasOwn = slot
      ? slot.assignedNodes({ flatten: true }).some((node) => node.textContent?.trim())
      : Boolean(own?.textContent);
    if (own && !slot) own.hidden = !hasOwn;
    if (!target) return;

    if (this.#given !== null && target.getAttribute('aria-label') === this.#given) {
      target.removeAttribute('aria-label');
    }
    this.#given = null;
    target.removeAttribute('aria-labelledby');
    if (target.hasAttribute('aria-label')) return;

    if (own && hasOwn) {
      if (this.#text) target.setAttribute('aria-labelledby', `${this.#copyText()} ${own.id}`);
      // An input is named by its own <label>; a fieldset's legend can be hidden, so it is not.
      else if (target.localName === 'fieldset') target.setAttribute('aria-labelledby', own.id);
    } else if (this.#text) {
      this.#given = this.#text;
      target.setAttribute('aria-label', this.#text);
    }
  }

  /** Copies the text into the shadow root, where `aria-labelledby` reaches it; returns its id. */
  #copyText(): string {
    if (!this.#copy) {
      this.#copy = document.createElement('span');
      this.#copy.id = `kpzi-external-label-${++ids}`;
      // Hidden, and an attribute rather than text: read as the name only, and not found as text a
      // second time (by a test's `getByText`, say).
      this.#copy.hidden = true;
      this.#host.shadowRoot?.append(this.#copy);
    }
    this.#copy.setAttribute('aria-label', this.#text);
    return this.#copy.id;
  }

  #onClick = (event: MouseEvent): void => {
    // A click on something inside the host starts there; one from a label starts at the host.
    if (event.composedPath()[0] !== this.#host) return;
    if (event.detail > 0) {
      // So does a click on the host's own empty space, beside the control: that one does nothing.
      const { left, right, top, bottom } = this.#host.getBoundingClientRect();
      const { clientX: x, clientY: y } = event;
      if (x >= left && x <= right && y >= top && y <= bottom) return;
    }
    if (this.#options.takesClick) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
    this.#options.activate();
  };
}
