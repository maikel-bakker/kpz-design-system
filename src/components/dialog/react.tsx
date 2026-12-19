import './index';
import { createElement, forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { dialogProps } from './kpzi-dialog';
import type { KpziDialog as KpziDialogElement } from './kpzi-dialog';

/** A dialog event, with the host as `currentTarget`. */
export type KpziDialogEvent = Event & { currentTarget: KpziDialogElement };

type DialogEventProps = {
  /** After the dialog opens. */
  onOpen?: (event: KpziDialogEvent) => void;
  /**
   * After the dialog closes, however it was closed. With a controlled `open`, set your state to
   * false here. Read `event.currentTarget.returnValue`.
   */
  onClose?: (event: KpziDialogEvent) => void;
  /** Before Escape or a backdrop click closes the dialog. `event.preventDefault()` keeps it open. */
  onCancel?: (event: KpziDialogEvent) => void;
};

type OmittedProps = 'aria-label' | 'onClose' | 'onCloseCapture' | 'onCancel' | 'onCancelCapture';

/**
 * Props of the React adapter: derived from `dialogProps`, plus standard HTML attributes and
 * events. `aria-label` is left out because the host does not forward it; use `headline` or
 * `label`. `onOpen`, `onClose` and `onCancel` are the dialog's own events.
 *
 * `open` maps to the reflecting attribute, so `open={state}` opens and closes the dialog. The
 * dialog also closes itself (Escape, a backdrop click, `<form method="dialog">`): update the
 * state in `onClose`, or the next `open={true}` render does not reopen it.
 */
export type KpziDialogProps = Omit<
  KpziReactProps<KpziDialogElement, typeof dialogProps>,
  OmittedProps
> &
  DialogEventProps;

const KpziDialogHost = createReactAdapter<KpziDialogElement, typeof dialogProps, OmittedProps>(
  'kpzi-dialog',
  dialogProps,
  'KpziDialogHost',
);

/**
 * Thin React adapter for `<kpzi-dialog>`. All behaviour lives in the Web Component. React 19
 * attaches `onClose` and `onCancel` to native `<dialog>` elements only, so the adapter adds the
 * three dialog event listeners to the host itself.
 */
export const KpziDialog = forwardRef<KpziDialogElement, KpziDialogProps>(function KpziDialog(
  { onOpen, onClose, onCancel, ...props },
  ref,
) {
  const host = useRef<KpziDialogElement>(null);
  useImperativeHandle(ref, () => host.current!, []);

  // The latest handlers, so the listeners are attached once.
  const handlers = useRef<DialogEventProps>({});
  useEffect(() => {
    handlers.current = { onOpen, onClose, onCancel };
  });

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const listeners = {
      open: (event: Event) => handlers.current.onOpen?.(event as KpziDialogEvent),
      close: (event: Event) => handlers.current.onClose?.(event as KpziDialogEvent),
      cancel: (event: Event) => handlers.current.onCancel?.(event as KpziDialogEvent),
    };
    for (const [type, listener] of Object.entries(listeners)) {
      element.addEventListener(type, listener);
    }
    return () => {
      for (const [type, listener] of Object.entries(listeners)) {
        element.removeEventListener(type, listener);
      }
    };
  }, []);

  return createElement(KpziDialogHost, { ...props, ref: host });
});
KpziDialog.displayName = 'KpziDialog';

// Re-exported so the declaration output keeps the import that loads the `<kpzi-dialog>` JSX typings.
export type { KpziDialogJsxAttributes } from './jsx';
