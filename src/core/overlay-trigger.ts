import { positionAnchor, type KpziAnchorDisposer, type KpziAnchorOptions } from './anchor';

/**
 * How an overlay (tooltip, menu, popover) found its trigger (#142):
 * - `wrap`: the trigger is the overlay's child in `slot="trigger"`. The default: trigger and
 *   overlay always share a tree scope, and no ids are needed.
 * - `for`: the `for` attribute names the trigger's id in the overlay's own tree scope, like
 *   `<label for>`. The escape hatch when a wrapper element would break a flex or grid layout.
 */
export type KpziOverlayTriggerMode = 'wrap' | 'for';

export interface KpziOverlayTriggerOptions {
  /** The `<slot name="trigger">` in the host's shadow root. */
  readonly slot: HTMLSlotElement;
  /**
   * The shadow element around `slot`, used as the anchor in `wrap` mode. It needs a box that hugs
   * the trigger: `display: inline-flex`. Not `inline-block`, which adds room for text descenders
   * below the trigger, and never `contents`, which has no box to anchor to.
   */
  readonly wrapper: HTMLElement;
  /**
   * Called after the trigger or the mode changes, with the new and the previous trigger. The same
   * trigger can switch mode (a `for` target that gets `slot="trigger"`), so read `mode` here too:
   * the positioned element differs between modes.
   */
  readonly onChange?: (trigger: HTMLElement | null, previous: HTMLElement | null) => void;
}

const tagName = (host: HTMLElement): string => `<${host.localName}>`;

/**
 * Finds and tracks an overlay's trigger, and anchors the overlay to it.
 *
 * In `wrap` mode the overlay's own popup (in its shadow root) is positioned against `wrapper`,
 * both in the shadow tree. In `for` mode the host itself is the positioned overlay: CSS anchor
 * names do not resolve from a shadow tree to an outer one in Chromium or Firefox, so the overlay
 * must be the host, a light-DOM sibling of the trigger. Its shadow root adopts
 * `anchorPositioningHostStyles` for that.
 *
 * The trigger is resolved on `connect()`, on `slotchange`, and whenever `resolve()` is called
 * (call it from the component's `update()` and before opening). It warns once per host when no
 * trigger is found after the current task, so a framework that renders the trigger later
 * does not trip it.
 */
export class OverlayTriggerController {
  readonly #host: HTMLElement;
  readonly #slot: HTMLSlotElement;
  readonly #wrapper: HTMLElement;
  readonly #onChange: KpziOverlayTriggerOptions['onChange'];
  #trigger: HTMLElement | null = null;
  #mode: KpziOverlayTriggerMode | null = null;
  #warned = false;
  #checkTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(host: HTMLElement, options: KpziOverlayTriggerOptions) {
    this.#host = host;
    this.#slot = options.slot;
    this.#wrapper = options.wrapper;
    this.#onChange = options.onChange;
  }

  /** The current trigger, or `null` when none is found. */
  get trigger(): HTMLElement | null {
    return this.#trigger;
  }

  /** How the trigger was found, or `null` when none is found. */
  get mode(): KpziOverlayTriggerMode | null {
    return this.#mode;
  }

  connect(): void {
    this.#slot.addEventListener('slotchange', this.#onSlotChange);
    this.resolve();
    clearTimeout(this.#checkTimer);
    this.#checkTimer = setTimeout(() => {
      this.resolve();
      this.#warnIfMissing();
    });
  }

  disconnect(): void {
    this.#slot.removeEventListener('slotchange', this.#onSlotChange);
    clearTimeout(this.#checkTimer);
    this.#set(null, null);
  }

  /** Looks the trigger up again; returns it. */
  resolve(): HTMLElement | null {
    const slotted = this.#slot
      .assignedElements({ flatten: true })
      .find((element): element is HTMLElement => element instanceof HTMLElement);
    if (slotted) {
      this.#set(slotted, 'wrap');
      return slotted;
    }

    const id = this.#host.getAttribute('for');
    const root = this.#host.getRootNode();
    const target =
      id && (root instanceof Document || root instanceof ShadowRoot)
        ? root.getElementById(id)
        : null;
    if (target instanceof HTMLElement) {
      this.#set(target, 'for');
      return target;
    }

    this.#set(null, null);
    return null;
  }

  /**
   * Anchors the overlay to the trigger: `popup` (in the shadow root) in `wrap` mode, the host in
   * `for` mode. Returns a disposer; a no-op when there is no trigger.
   */
  anchor(popup: HTMLElement, options?: KpziAnchorOptions): KpziAnchorDisposer {
    const trigger = this.resolve();
    if (!trigger) return () => {};
    return this.#mode === 'wrap'
      ? positionAnchor(this.#wrapper, popup, options)
      : positionAnchor(trigger, this.#host, options);
  }

  #onSlotChange = (): void => {
    this.resolve();
  };

  #set(trigger: HTMLElement | null, mode: KpziOverlayTriggerMode | null): void {
    if (trigger === this.#trigger && mode === this.#mode) return;
    const previous = this.#trigger;
    this.#trigger = trigger;
    this.#mode = mode;
    this.#onChange?.(trigger, previous);
  }

  #warnIfMissing(): void {
    if (this.#trigger || this.#warned || !this.#host.isConnected) return;
    this.#warned = true;
    const id = this.#host.getAttribute('for');
    if (id && this.#host.ownerDocument.getElementById(id) !== null) {
      console.warn(
        `[KPZI] ${tagName(this.#host)} for="${id}" names an element in another tree scope. Put the trigger in the same shadow root (or both in the light DOM), or wrap it: <… slot="trigger">.`,
      );
      return;
    }
    console.warn(
      id
        ? `[KPZI] ${tagName(this.#host)} for="${id}" names no element in its tree scope.`
        : `[KPZI] ${tagName(this.#host)} has no trigger. Wrap it (<button slot="trigger">) or set for="<trigger id>".`,
    );
  }
}
