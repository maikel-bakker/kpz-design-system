import {
  KpziElement,
  OverlayTriggerController,
  anchorPositioningHostStyles,
  anchorPositioningStyles,
  bool,
  isKpziTrigger,
  oneOf,
  str,
  warnHostAriaLabel,
  type KpziAnchorDisposer,
} from '../../core';
import {
  POPOVER_PLACEMENTS,
  popoverHostStyles,
  popoverStyles,
  type KpziPopoverPlacement,
} from './kpzi-popover.css';

export type { KpziPopoverPlacement } from './kpzi-popover.css';

export const KPZI_POPOVER_DEFAULT_PLACEMENT: KpziPopoverPlacement = 'block-end-start';

/**
 * The public attribute/property API of `<kpzi-popover>`. Each key is a reflecting property; its
 * attribute is the kebab-case form. The React adapter props and the JSX attribute types are
 * derived from this object, so add or change props here only.
 */
export const popoverProps = {
  /**
   * The id of the trigger, in the popover's own tree scope (like `<label for>`). Use it only when
   * wrapping the trigger (`slot="trigger"`) would break a flex or grid layout; a slotted trigger
   * wins. With `for`, the host element itself becomes the popover.
   */
  for: str(),
  /**
   * The heading: rendered as the popover's `<h2>` and its accessible name. Use `label` instead
   * only when the popover cannot show a heading.
   */
  heading: str(),
  /** Accessible name when there is no `heading`, applied as the dialog's `aria-label`. */
  label: str(),
  /**
   * Where the popover sits relative to its trigger: a logical side and an alignment. It flips to
   * the other side, or the other alignment, when it would not fit in the viewport. Invalid values
   * fall back to `block-end-start` (below the trigger, aligned to its start edge).
   */
  placement: oneOf(POPOVER_PLACEMENTS, KPZI_POPOVER_DEFAULT_PLACEMENT),
  /**
   * Whether the popover is open. Reflects: setting it opens or closes the popover, and closing it
   * any other way (Escape, an outside click, the trigger, `hide()`) removes the attribute.
   */
  open: bool(),
};

/** Elements a user can reach with Tab, for initial focus. */
const FOCUSABLE =
  'a[href], area[href], button, input:not([type="hidden"]), select, textarea, iframe, summary, [contenteditable=""], [contenteditable="true"], [tabindex]';

const isFocusable = (element: Element): element is HTMLElement => {
  if (!(element instanceof HTMLElement)) return false;
  if (element.matches(':disabled') || element.closest('[inert]')) return false;
  if (element.shadowRoot?.delegatesFocus) return element.checkVisibility();
  if (!element.matches(FOCUSABLE) || element.tabIndex < 0) return false;
  return element.checkVisibility();
};

/** The focused element, followed into open shadow roots. */
const deepActiveElement = (): Element | null => {
  let active = document.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  return active;
};

/** The node's ancestors (itself first), crossing shadow boundaries to their hosts. */
const composedAncestors = (node: Node | null): Node[] => {
  const nodes: Node[] = [];
  while (node) {
    nodes.push(node);
    node = node instanceof ShadowRoot ? node.host : node.parentNode;
  }
  return nodes;
};

/**
 * Whether `root` holds an open popover that Escape closes (`auto` or `hint`), looking into open
 * shadow roots: a menu opened from inside the popover closes before the popover does.
 */
const hasOpenPopover = (root: ParentNode, except: Element): boolean => {
  for (const element of root.querySelectorAll('*')) {
    if (
      element !== except &&
      element.matches(':popover-open') &&
      element.getAttribute('popover') !== 'manual'
    ) {
      return true;
    }
    if (element.shadowRoot && hasOpenPopover(element.shadowRoot, except)) return true;
  }
  return false;
};

let warnedUnnamed = false;

const isCustomElement = (element: Element): boolean => element.localName.includes('-');

/**
 * `<kpzi-popover>`: a non-modal surface anchored to a trigger, for richer content than a tooltip:
 * a short explanation with a link (a toggletip, "What's this?"), or a small form or set of actions
 * that does not justify a dialog. Built on the native Popover API (`popover="auto"`): the browser
 * puts it in the top layer and closes it on Escape or an outside click.
 *
 * Visuals come from the HTML/CSS layer (`popover.css`): the shadow root renders the same
 * `.kpzi-popover` markup as plain HTML and adopts that stylesheet. This class adds behaviour:
 * finding the trigger (wrapped in `slot="trigger"`, or named by `for`), opening on the trigger's
 * click or keyboard activation, anchoring to it (`src/core/anchor.ts`), `aria-expanded` on the
 * trigger, moving focus into the popover and back to the trigger, and events from the host.
 *
 * Trigger modes (foundations: "Overlay triggers"):
 * - wrap (default): the trigger is a child with `slot="trigger"`. The popover is an inner element
 *   of the shadow root, anchored to a wrapper around the trigger slot.
 * - `for`: the trigger is elsewhere in the same tree scope. The host itself is the popover (it gets
 *   the `popover` attribute), because an anchor in the light DOM cannot position an element in a
 *   shadow tree in Chromium or Firefox.
 *
 * @slot trigger - A native `<button>`, `<kpzi-button>`, `<kpzi-icon-button>` or `<kpzi-fab>`.
 * @slot - The body: supporting text, links, a small form.
 * @slot actions - Text buttons, aligned to the inline end.
 * @csspart trigger - The wrapper around the trigger slot: the anchor in wrap mode.
 * @csspart popover - The `.kpzi-popover` container (`role="dialog"`).
 * @csspart heading - The `<h2>` that shows `heading` (hidden when empty).
 * @csspart body - Wrapper around the default slot.
 * @csspart actions - Wrapper around the `actions` slot (hidden when empty).
 * @fires toggle - A `ToggleEvent` after the popover opens or closes (`newState` is `open` or `closed`). Does not bubble.
 */
export class KpziPopover extends KpziElement({
  props: popoverProps,
  // The anchor sheets come first so the layer's own max-inline-size wins over the helper's 100%.
  styles: [anchorPositioningStyles, anchorPositioningHostStyles, popoverStyles, popoverHostStyles],
  shadow: { mode: 'open' },
}) {
  readonly #wrapper: HTMLSpanElement;
  readonly #inner: HTMLDivElement;
  readonly #heading: HTMLHeadingElement;
  readonly #actions: HTMLDivElement;
  readonly #defaultSlot: HTMLSlotElement;
  readonly #actionsSlot: HTMLSlotElement;
  readonly #trigger: OverlayTriggerController;
  #disposeAnchor: KpziAnchorDisposer = () => {};
  /** The trigger whose `aria-expanded` this popover set, to clean up when it changes. */
  #ariaTrigger: HTMLElement | null = null;
  /** Whether focus was inside the popover as it began to close. */
  #hadFocus = false;
  /** When the popover last began to close (`performance.now()`). */
  #closedAt = Number.NEGATIVE_INFINITY;
  /** The current pointer press on the trigger. */
  #press: { wasOpen: boolean; at: number } | null = null;

  constructor() {
    super();

    const wrapper = document.createElement('span');
    wrapper.className = 'trigger';
    wrapper.setAttribute('part', 'trigger');
    const triggerSlot = document.createElement('slot');
    triggerSlot.name = 'trigger';
    wrapper.append(triggerSlot);

    const inner = document.createElement('div');
    inner.className = 'kpzi-popover';
    inner.setAttribute('part', 'popover');
    inner.setAttribute('role', 'dialog');
    // Focus target when the popover has nothing focusable inside (Popover: "Focus").
    inner.tabIndex = -1;

    const heading = document.createElement('h2');
    heading.className = 'kpzi-popover__heading';
    heading.setAttribute('part', 'heading');
    heading.id = 'heading';

    const body = document.createElement('div');
    body.className = 'kpzi-popover__body';
    body.setAttribute('part', 'body');
    const defaultSlot = document.createElement('slot');
    body.append(defaultSlot);

    const actions = document.createElement('div');
    actions.className = 'kpzi-popover__actions';
    actions.setAttribute('part', 'actions');
    const actionsSlot = document.createElement('slot');
    actionsSlot.name = 'actions';
    actions.append(actionsSlot);

    inner.append(heading, body, actions);
    // The popover follows the trigger in the shadow tree, so in wrap mode its content comes right
    // after the trigger in Tab order.
    this.renderRoot.append(wrapper, inner);

    this.#wrapper = wrapper;
    this.#inner = inner;
    this.#heading = heading;
    this.#actions = actions;
    this.#defaultSlot = defaultSlot;
    this.#actionsSlot = actionsSlot;
    this.#trigger = new OverlayTriggerController(this, {
      slot: triggerSlot,
      wrapper,
      onChange: this.#onTriggerChange,
    });

    actionsSlot.addEventListener('slotchange', this.#syncActions);
    // The popover is the inner element in wrap mode and the host with `for`: listen on both.
    for (const target of [inner, this]) {
      target.addEventListener('beforetoggle', this.#onBeforeToggle);
      target.addEventListener('toggle', this.#onToggle);
    }

    this.#syncActions();
    this.updateAll();
  }

  // ---- Properties and methods ----
  // Schema props (for, heading, label, placement, open) are generated from `popoverProps`.

  /** The trigger the popover found (wrapped, or named by `for`), or `null`. */
  get trigger(): HTMLElement | null {
    return this.#trigger.trigger;
  }

  /** Opens the popover. The same as `open = true`. */
  show(): void {
    this.open = true;
  }

  /** Closes the popover. The same as `open = false`. */
  hide(): void {
    this.open = false;
  }

  /** Opens the popover when it is closed, closes it when it is open; `force` picks one. */
  toggle(force?: boolean): void {
    this.open = force ?? !this.open;
  }

  // ---- Lifecycle ----

  connectedCallback(): void {
    warnHostAriaLabel(this);
    this.#warnIfUnnamed();
    this.#trigger.connect();
    this.#syncMode();
    // A popover that is already open when it connects (markup with `open`) does not take focus
    // from the page, as a native <dialog open> does not.
    this.#syncOpen(false);
  }

  disconnectedCallback(): void {
    // A removed popover leaves the top layer without a `toggle` event; the host keeps `open`, so
    // putting the element back opens it again.
    this.#trigger.disconnect();
    this.#disposeAnchor();
    this.#untrack();
  }

  // ---- Internals ----

  protected override update(changed: ReadonlySet<keyof typeof popoverProps>): void {
    const heading = this.heading;
    this.#heading.textContent = heading;
    this.#heading.hidden = !heading;
    if (heading) {
      this.#inner.setAttribute('aria-labelledby', this.#heading.id);
      this.#inner.removeAttribute('aria-label');
    } else {
      this.#inner.removeAttribute('aria-labelledby');
      if (this.label) this.#inner.setAttribute('aria-label', this.label);
      else this.#inner.removeAttribute('aria-label');
    }

    if (!this.isConnected) return;
    if (changed.has('for')) this.#trigger.resolve();
    this.#syncMode();
    this.#syncOpen();
    if (changed.has('placement') && this.#isOpen) this.#anchor();
    this.#syncTriggerAria();
  }

  /** The element that carries the `popover` attribute: the inner element when wrapping, else the host. */
  get #popup(): HTMLElement {
    return this.#trigger.mode === 'wrap' ? this.#inner : this;
  }

  get #isOpen(): boolean {
    return this.#popup.matches(':popover-open');
  }

  /** Puts the `popover` attribute on the element the current trigger mode needs. */
  #syncMode(): void {
    if (!this.isConnected) return;
    const wrap = this.#trigger.mode === 'wrap';
    const popup = wrap ? this.#inner : this;
    const other = wrap ? this : this.#inner;
    // Moving the attribute closes an open popover; open the new one in #syncOpen.
    if (other.hasAttribute('popover')) other.removeAttribute('popover');
    if (popup.getAttribute('popover') !== 'auto') popup.setAttribute('popover', 'auto');
    this.#wrapper.hidden = !wrap;
  }

  /** Opens or closes the popover to match the `open` attribute. */
  #syncOpen(moveFocus = true): void {
    if (!this.isConnected) return;
    const isOpen = this.#isOpen;
    if (this.open && !isOpen) this.#show(moveFocus);
    else if (!this.open && isOpen) this.#popup.hidePopover();
  }

  #show(moveFocus: boolean): void {
    const trigger = this.#trigger.resolve();
    this.#syncMode();
    this.#anchor();
    const popup = this.#popup;
    // `source` makes the trigger the popover's invoker (focus order, light dismiss) where the
    // browser supports it; older browsers ignore the argument.
    popup.showPopover(trigger ? { source: trigger } : undefined);
    this.#track();
    if (moveFocus) this.#focusInitial();
  }

  /**
   * Escape and outside presses, while open. The browser's own light dismiss and close request
   * respond to trusted input only; these listeners give scripted input (assistive technology,
   * automation, tests) the same result, and keep Escape that a control inside already handled
   * (`preventDefault()`, an open menu) from closing the popover. Each is a no-op when the browser
   * already closed it.
   */
  #track(): void {
    document.addEventListener('keydown', this.#onDocumentKeyDown);
    document.addEventListener('pointerdown', this.#onDocumentPointerDown, true);
  }

  #untrack(): void {
    document.removeEventListener('keydown', this.#onDocumentKeyDown);
    document.removeEventListener('pointerdown', this.#onDocumentPointerDown, true);
  }

  #onDocumentKeyDown = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) return;
    if (!this.#isOpen) return;
    const path = event.composedPath();
    const trigger = this.#trigger.trigger;
    // Escape belongs to this popover when focus is in it or on its trigger.
    if (!path.includes(this) && !(trigger && path.includes(trigger))) return;
    if (hasOpenPopover(this, this.#inner)) return;
    event.preventDefault();
    this.open = false;
  };

  #onDocumentPointerDown = (event: PointerEvent): void => {
    if (!this.#isOpen) return;
    const path = event.composedPath();
    const trigger = this.#trigger.trigger;
    // A press on the trigger is the trigger's own click (#onTriggerClick).
    if (trigger && path.includes(trigger)) return;
    if (path.includes(this)) return;
    // A press in another open popover (one opened from inside this one, in the top layer) is not
    // outside.
    if (path.some((node) => node instanceof HTMLElement && node.matches(':popover-open'))) return;
    this.open = false;
  };

  #anchor(): void {
    this.#disposeAnchor();
    this.#disposeAnchor = this.#trigger.anchor(this.#inner, { placement: this.placement });
  }

  /**
   * Moves focus into the popover (provisional, #167): the `autofocus` element, else the first
   * focusable element in the body or actions, else the container itself.
   */
  #focusInitial(): void {
    const descendants = (slot: HTMLSlotElement): Element[] =>
      slot
        .assignedElements({ flatten: true })
        .flatMap((element) => [element, ...element.querySelectorAll('*')]);
    const content = [...descendants(this.#defaultSlot), ...descendants(this.#actionsSlot)];
    const target =
      content.find((element) => element.hasAttribute('autofocus') && isFocusable(element)) ??
      content.find(isFocusable) ??
      this.#inner;
    (target as HTMLElement).focus();
  }

  /** True when focus is in the popover: its shadow container or its slotted content, not the trigger. */
  #containsFocus(): boolean {
    const path = composedAncestors(deepActiveElement());
    const trigger = this.#trigger.trigger;
    return path.includes(this) && !(trigger && path.includes(trigger));
  }

  #syncTriggerAria(): void {
    const trigger = this.#trigger.trigger;
    if (this.#ariaTrigger && this.#ariaTrigger !== trigger) this.#clearTriggerAria();
    if (!trigger) return;
    if (isKpziTrigger(trigger)) {
      this.#ariaTrigger = trigger;
      trigger.setAttribute('expanded', String(this.#isOpen));
      trigger.setAttribute('haspopup', 'dialog');
      return;
    }
    if (isCustomElement(trigger)) return;
    this.#ariaTrigger = trigger;
    trigger.setAttribute('aria-expanded', String(this.#isOpen));
    // An idref cannot point from the trigger into the shadow root, so aria-controls is only
    // possible with `for`, where the host (which holds the dialog) is the trigger's sibling.
    if (this.#trigger.mode === 'for' && this.id) trigger.setAttribute('aria-controls', this.id);
    else if (trigger.getAttribute('aria-controls') === this.id) {
      trigger.removeAttribute('aria-controls');
    }
  }

  #clearTriggerAria(): void {
    const trigger = this.#ariaTrigger;
    if (!trigger) return;
    if (isKpziTrigger(trigger)) {
      trigger.removeAttribute('expanded');
      trigger.removeAttribute('haspopup');
      this.#ariaTrigger = null;
      return;
    }
    trigger.removeAttribute('aria-expanded');
    if (this.id && trigger.getAttribute('aria-controls') === this.id) {
      trigger.removeAttribute('aria-controls');
    }
    this.#ariaTrigger = null;
  }

  /** Called when the trigger changes, or when the same trigger switches between wrap and `for`. */
  #onTriggerChange = (trigger: HTMLElement | null, previous: HTMLElement | null): void => {
    if (previous) {
      previous.removeEventListener('pointerdown', this.#onTriggerPointerDown);
      previous.removeEventListener('click', this.#onTriggerClick);
    }
    this.#clearTriggerAria();
    if (trigger) {
      trigger.addEventListener('pointerdown', this.#onTriggerPointerDown);
      trigger.addEventListener('click', this.#onTriggerClick);
    }
    // A new trigger, or the same one switching between wrap and `for`: the anchor pair changes
    // (the wrapper and inner popup, or the trigger and host), so drop the old one. An open popover
    // is anchored again as #syncOpen reopens it.
    this.#disposeAnchor();
    this.#disposeAnchor = () => {};
    if (this.isConnected) {
      // Moving the `popover` attribute to the other element closes the popover; reopen it there
      // without moving focus.
      this.#syncMode();
      this.#syncOpen(false);
      this.#syncTriggerAria();
    }
  };

  #onTriggerPointerDown = (): void => {
    this.#press = { wasOpen: this.#isOpen, at: performance.now() };
  };

  /**
   * The trigger's click (pointer, Enter or Space) toggles the popover. A press on the trigger of
   * an open popover can light-dismiss it before the click arrives (browsers without the `source`
   * invoker); that click must not reopen it. The press closed it when the popover was open as the
   * press reached the trigger, or closed during the same pointerdown, just before it reached the
   * trigger (within a few milliseconds: one task).
   */
  #onTriggerClick = (): void => {
    const press = this.#press;
    this.#press = null;
    const isOpen = this.#isOpen;
    const closedByPress = press !== null && (press.wasOpen || this.#closedAt >= press.at - 5);
    if (!isOpen && closedByPress) return;
    this.open = !isOpen;
  };

  #onBeforeToggle = (event: Event): void => {
    if (event.target !== this.#popup || (event as ToggleEvent).newState !== 'closed') return;
    this.#hadFocus = this.#containsFocus();
    this.#closedAt = performance.now();
  };

  #onToggle = (event: Event): void => {
    const popup = this.#popup;
    // Ignores the event this class forwards on the host, and a stale one from the element that no
    // longer is the popover (the trigger mode changed).
    if (event.target !== popup) return;
    const { newState, oldState } = event as ToggleEvent;
    const isOpen = popup.matches(':popover-open');
    if (newState === 'closed' && !isOpen) {
      this.#untrack();
      this.open = false;
      this.#restoreFocus();
    } else if (newState === 'open' && isOpen) {
      this.open = true;
    }
    this.#syncTriggerAria();
    // Native `toggle` fires on the host itself with `for`; when wrapping, forward the inner one.
    if (popup !== this) this.dispatchEvent(new ToggleEvent('toggle', { newState, oldState }));
  };

  /**
   * Focus inside the popover goes back to the trigger when it closes (Escape, an outside click on
   * nothing focusable, the trigger, `hide()`). A click that moved focus to another control keeps it
   * there.
   */
  #restoreFocus(): void {
    const hadFocus = this.#hadFocus;
    this.#hadFocus = false;
    const trigger = this.#trigger.trigger;
    if (!hadFocus || !trigger) return;
    const active = deepActiveElement();
    if (active === null || active === document.body || this.#containsFocus()) trigger.focus();
  }

  /** Warns once per page when a popover connects with neither `heading` nor `label`. */
  #warnIfUnnamed(): void {
    if (warnedUnnamed || this.heading || this.label) return;
    warnedUnnamed = true;
    console.warn(
      '<kpzi-popover> has no accessible name. Set `heading`, or `label` when there is no visible heading.',
      this,
    );
  }

  #syncActions = (): void => {
    this.#actions.hidden = this.#actionsSlot.assignedNodes({ flatten: true }).length === 0;
  };
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-popover': KpziPopover;
  }
}
