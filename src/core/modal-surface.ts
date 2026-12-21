export interface KpziModalSurfaceOptions {
  lightDismiss?: () => boolean;
  escapeRoot?: ParentNode;
  focusInitial?: () => void;
  onCancel?: (event: Event) => void;
  onClose?: () => void;
}

const openSurfaces: KpziModalSurfaceController[] = [];
let lockedOverflow: string | null = null;

const setScrollLock = (locked: boolean): void => {
  if (locked) {
    if (lockedOverflow === null) lockedOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
  } else if (openSurfaces.length === 0 && lockedOverflow !== null) {
    document.documentElement.style.overflow = lockedOverflow;
    lockedOverflow = null;
  }
};

const hasOpenPopover = (root: ParentNode): boolean => {
  for (const element of root.querySelectorAll('*')) {
    if (element.matches(':popover-open') && element.getAttribute('popover') !== 'manual')
      return true;
    if (element.shadowRoot && hasOpenPopover(element.shadowRoot)) return true;
  }
  return false;
};

/** Shared native-dialog controller for modal surfaces (dialog, sheets and drawers). */
export class KpziModalSurfaceController {
  readonly #dialog: HTMLDialogElement;
  readonly #options: KpziModalSurfaceOptions;
  #pressedOutside = false;
  /** Set while an Escape keydown belongs to a field inside, so the native `cancel` it causes is ignored. */
  #escapeOwnedByField = false;

  constructor(dialog: HTMLDialogElement, options: KpziModalSurfaceOptions = {}) {
    this.#dialog = dialog;
    this.#options = options;
    dialog.addEventListener('cancel', this.#onCancel);
    dialog.addEventListener('close', this.#onClose);
    dialog.addEventListener('pointerdown', this.#onPointerDown);
    dialog.addEventListener('click', this.#onClick);
  }

  get open(): boolean {
    return this.#dialog.open;
  }

  sync(open: boolean): void {
    if (open && !this.#dialog.open) this.showModal();
    else if (!open && this.#dialog.open) this.close();
  }

  showModal(): void {
    if (this.#dialog.open) return;
    this.#dialog.showModal();
    openSurfaces.push(this);
    document.addEventListener('keydown', this.#onDocumentKeyDown);
    setScrollLock(true);
    this.#options.focusInitial?.();
  }

  close(returnValue?: string): void {
    if (!this.#dialog.open) return;
    if (returnValue === undefined) this.#dialog.close();
    else this.#dialog.close(returnValue);
    this.#untrack();
  }

  requestClose(): boolean {
    if (!this.#dialog.open) return false;
    const event = new Event('cancel', { cancelable: true });
    if (!this.#dialog.dispatchEvent(event)) return false;
    this.close();
    return true;
  }

  dispose(): void {
    if (this.#dialog.open) this.#dialog.close();
    this.#untrack();
    this.#dialog.removeEventListener('cancel', this.#onCancel);
    this.#dialog.removeEventListener('close', this.#onClose);
    this.#dialog.removeEventListener('pointerdown', this.#onPointerDown);
    this.#dialog.removeEventListener('click', this.#onClick);
  }

  #untrack(): void {
    const index = openSurfaces.indexOf(this);
    if (index >= 0) openSurfaces.splice(index, 1);
    document.removeEventListener('keydown', this.#onDocumentKeyDown);
    setScrollLock(false);
  }

  #onCancel = (event: Event): void => {
    // WebKit still fires the dialog's native `cancel` for an Escape that a search field handled.
    if (this.#escapeOwnedByField) {
      event.preventDefault();
      return;
    }
    this.#options.onCancel?.(event);
    if (!event.defaultPrevented) this.close();
  };

  #onClose = (): void => {
    this.#untrack();
    this.#options.onClose?.();
  };

  #onDocumentKeyDown = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || event.defaultPrevented || openSurfaces.at(-1) !== this) return;
    const path = event.composedPath();
    const target = path[0];
    if (target instanceof HTMLInputElement && target.type === 'search' && target.value !== '') {
      this.#escapeOwnedByField = true;
      setTimeout(() => {
        this.#escapeOwnedByField = false;
      });
      return;
    }
    if (hasOpenPopover(this.#options.escapeRoot ?? this.#dialog)) return;
    if (
      !path.includes(this.#dialog) &&
      path.some((node) => node instanceof HTMLDialogElement && node.open)
    )
      return;
    event.preventDefault();
    this.requestClose();
  };

  #onPointerDown = (event: PointerEvent): void => {
    const box = this.#dialog.getBoundingClientRect();
    this.#pressedOutside =
      event.composedPath()[0] === this.#dialog &&
      (event.clientX < box.left ||
        event.clientX > box.right ||
        event.clientY < box.top ||
        event.clientY > box.bottom);
  };

  #onClick = (_event: MouseEvent): void => {
    const outside = this.#pressedOutside;
    this.#pressedOutside = false;
    if (outside && this.#options.lightDismiss?.() !== false) this.requestClose();
  };
}
