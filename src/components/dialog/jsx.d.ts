import type { KpziJsxAttributes } from '../../core/react';
import type { KpziDialog, dialogProps } from './kpzi-dialog';

/**
 * Attribute-level JSX typing for using `<kpzi-dialog>` directly in TSX. Derived from `dialogProps`.
 *
 * React's `onClose` and `onCancel` are left out: React 19 only attaches them to a native
 * `<dialog>`, so on `<kpzi-dialog>` they never fire. Use the React adapter (`onOpen`, `onClose`,
 * `onCancel`) or `addEventListener` on a ref.
 */
export type KpziDialogJsxAttributes = Omit<
  KpziJsxAttributes<KpziDialog, typeof dialogProps>,
  'onClose' | 'onCloseCapture' | 'onCancel' | 'onCancelCapture'
>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-dialog': KpziDialogJsxAttributes;
    }
  }
}
