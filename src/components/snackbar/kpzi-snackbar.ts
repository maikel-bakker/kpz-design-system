import { KpziElement, bool, num, oneOf, str } from '../../core';
import '../icon';
import '../../icons/close';
import { SNACKBAR_VARIANTS, snackbarHostStyles, snackbarStyles } from './kpzi-snackbar.css';

export type KpziSnackbarVariant = (typeof SNACKBAR_VARIANTS)[number];
export type KpziSnackbarCloseReason = 'timeout' | 'action' | 'dismiss' | 'replaced';

export const KPZI_SNACKBAR_DEFAULT_VARIANT: KpziSnackbarVariant = 'default';

export const snackbarProps = {
  /** Whether the snackbar is visible. Showing it never moves focus. */
  open: bool(),
  /** Optional message prop; the default slot is preferred when rich phrasing is needed. */
  message: str(),
  /** Optional action label. Actions keep the snackbar open until acted on or dismissed. */
  actionLabel: str(),
  /** Whether to show the close button. */
  closable: bool(),
  /** Localised accessible name for the close button. */
  closeLabel: str('Close'),
  /** Auto-dismiss delay in milliseconds. Actions disable auto-dismiss; set to 0 for other persistent messages. */
  duration: num(5000),
  /** Stacks actions below the message for long content. */
  long: bool(),
  /** Visual variant. */
  variant: oneOf(SNACKBAR_VARIANTS, KPZI_SNACKBAR_DEFAULT_VARIANT),
};

export type KpziSnackbarOptions = {
  message: string;
  actionLabel?: string;
  closable?: boolean;
  duration?: number;
};

const queue: Array<KpziSnackbarOptions & { resolve: (reason: KpziSnackbarCloseReason) => void }> =
  [];
let helperElement: KpziSnackbar | undefined;
let activeRequest: (typeof queue)[number] | undefined;

const processQueue = (): void => {
  if (activeRequest || queue.length === 0) return;
  const request = queue.shift();
  if (!request) return;
  activeRequest = request;
  const element = helperElement ?? document.createElement('kpzi-snackbar');
  helperElement = element;
  if (!element.isConnected) document.body.append(element);
  element.message = request.message;
  element.actionLabel = request.actionLabel ?? '';
  element.closable = request.closable ?? false;
  element.duration = request.duration ?? 5000;
  element.show();
};

/** Show one snackbar at a time; later calls wait until the current snackbar closes. */
export const showSnackbar = (options: KpziSnackbarOptions): Promise<KpziSnackbarCloseReason> =>
  new Promise((resolve) => {
    queue.push({ ...options, resolve });
    processQueue();
  });

/** `<kpzi-snackbar>` provides brief, non-modal feedback with an optional action. */
export class KpziSnackbar extends KpziElement({
  props: snackbarProps,
  styles: [snackbarStyles, snackbarHostStyles],
  shadow: { mode: 'open' },
}) {
  readonly #inner: HTMLDivElement;
  readonly #message: HTMLParagraphElement;
  readonly #slot: HTMLSlotElement;
  readonly #live: HTMLSpanElement;
  readonly #action: HTMLButtonElement;
  readonly #close: HTMLButtonElement;
  #lastMessage = '';
  #lastTimerKey = '';
  #timer: number | undefined;
  #startedAt = 0;
  #remaining = 0;

  constructor() {
    super();
    const inner = document.createElement('div');
    inner.className = 'kpzi-snackbar';
    inner.setAttribute('part', 'snackbar');
    inner.setAttribute('popover', 'manual');

    const message = document.createElement('p');
    message.className = 'kpzi-snackbar__message';
    message.setAttribute('part', 'message');
    const slot = document.createElement('slot');
    message.append(slot);

    const actions = document.createElement('div');
    actions.className = 'kpzi-snackbar__actions';
    actions.setAttribute('part', 'actions');

    const action = document.createElement('button');
    action.className = 'kpzi-snackbar__action';
    action.type = 'button';
    action.setAttribute('part', 'action');

    const close = document.createElement('button');
    close.className = 'kpzi-snackbar__close';
    close.type = 'button';
    close.setAttribute('part', 'close');
    const closeIcon = document.createElement('kpzi-icon');
    closeIcon.name = 'close';
    closeIcon.size = 'sm';
    close.append(closeIcon);

    const live = document.createElement('span');
    live.className = 'kpzi-snackbar__live';
    live.setAttribute('role', 'status');
    live.setAttribute('aria-live', 'polite');
    live.setAttribute('aria-atomic', 'true');

    actions.append(action, close);
    inner.append(message, actions);
    this.renderRoot.append(inner, live);
    this.#inner = inner;
    this.#message = message;
    this.#slot = slot;
    this.#live = live;
    this.#action = action;
    this.#close = close;

    slot.addEventListener('slotchange', () => this.updateAll());
    action.addEventListener('click', this.#onAction);
    close.addEventListener('click', () => this.close('dismiss'));
    inner.addEventListener('pointerenter', this.#pauseTimer);
    inner.addEventListener('pointerleave', this.#resumeTimer);
    inner.addEventListener('focusin', this.#pauseTimer);
    inner.addEventListener('focusout', this.#resumeTimer);
    this.addEventListener('keydown', this.#onKeydown);
    this.updateAll();
  }

  connectedCallback(): void {
    document.addEventListener('visibilitychange', this.#onVisibilityChange);
    this.#syncOpen(this.open ? this.#lastMessage : undefined);
  }

  disconnectedCallback(): void {
    this.#clearTimer();
    document.removeEventListener('visibilitychange', this.#onVisibilityChange);
  }

  /** Show the snackbar without moving focus. */
  show(): void {
    this.open = true;
  }

  /** Close the snackbar and report why it closed. */
  close(reason: KpziSnackbarCloseReason = 'dismiss'): void {
    if (!this.open) return;
    this.#clearTimer();
    this.open = false;
    this.#live.textContent = '';
    this.dispatchEvent(
      new CustomEvent('close', { bubbles: true, composed: true, detail: { reason } }),
    );
    if (this === helperElement && activeRequest) {
      activeRequest.resolve(reason);
      activeRequest = undefined;
      processQueue();
    }
  }

  protected override update(): void {
    this.#inner.className = `kpzi-snackbar kpzi-snackbar--${this.variant}${this.long ? ' kpzi-snackbar--long' : ''}`;
    if (this.message) {
      if (this.#slot.isConnected) this.#slot.remove();
      if (this.#message.textContent !== this.message) this.#message.textContent = this.message;
    } else if (!this.#slot.isConnected) {
      this.#message.append(this.#slot);
    }
    this.#action.textContent = this.actionLabel;
    this.#action.hidden = !this.actionLabel;
    this.#close.hidden = !this.closable;
    this.#close.setAttribute('aria-label', this.closeLabel);
    const message = this.message || this.textContent?.trim() || '';
    const messageChanged = message !== this.#lastMessage;
    this.#lastMessage = message;
    const timerKey = `${this.duration}|${this.actionLabel}`;
    const timerChanged = timerKey !== this.#lastTimerKey;
    this.#lastTimerKey = timerKey;
    if (this.isConnected) {
      if (timerChanged && this.open) this.#clearTimer();
      this.#syncOpen(messageChanged ? message : undefined);
    }
  }

  #syncOpen(message?: string): void {
    if (this.open) {
      this.#inner.hidden = false;
      if (message !== undefined) {
        this.#live.textContent = '';
        this.#live.textContent = message;
      }
      if (typeof this.#inner.showPopover === 'function' && !this.#inner.matches(':popover-open')) {
        this.#inner.showPopover();
      }
      this.#startTimer();
    } else {
      this.#clearTimer();
      this.#live.textContent = '';
      if (typeof this.#inner.hidePopover === 'function' && this.#inner.matches(':popover-open')) {
        this.#inner.hidePopover();
      }
      this.#inner.hidden = true;
    }
  }

  #startTimer(): void {
    if (this.actionLabel || this.duration <= 0 || this.#timer !== undefined) return;
    this.#remaining = this.#remaining || this.duration;
    this.#startedAt = performance.now();
    this.#timer = window.setTimeout(() => this.close('timeout'), this.#remaining);
  }

  #clearTimer(): void {
    if (this.#timer !== undefined) window.clearTimeout(this.#timer);
    this.#timer = undefined;
    this.#remaining = 0;
  }

  #pauseTimer = (): void => {
    if (this.#timer === undefined) return;
    this.#remaining = Math.max(0, this.#remaining - (performance.now() - this.#startedAt));
    window.clearTimeout(this.#timer);
    this.#timer = undefined;
  };

  #resumeTimer = (): void => {
    if (this.open) this.#startTimer();
  };

  #onVisibilityChange = (): void => {
    if (document.hidden) this.#pauseTimer();
    else this.#resumeTimer();
  };

  #onAction = (event: MouseEvent): void => {
    const action = new CustomEvent('action', { bubbles: true, composed: true, cancelable: true });
    if (!this.dispatchEvent(action)) {
      event.preventDefault();
      return;
    }
    this.close('action');
  };

  #onKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && this.open) {
      event.preventDefault();
      this.close('dismiss');
    }
  };
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-snackbar': KpziSnackbar;
  }
}
