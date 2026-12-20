import './index';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { menuProps } from './kpzi-menu';
import type { KpziMenu as KpziMenuElement } from './kpzi-menu';
import { menuItemProps } from './kpzi-menu-item';
import type { KpziMenuItem as KpziMenuItemElement } from './kpzi-menu-item';

/**
 * Props of the menu adapter: derived from `menuProps`, plus standard HTML attributes and events.
 * `aria-label` is left out because the host does not forward it; use `label`.
 *
 * `open` maps to a reflecting attribute; the menu also opens and closes itself, so listen for
 * `toggle` with a ref (`addEventListener('toggle', …)`) to keep React state in step. `select` is
 * a custom event: listen for it with a ref too.
 */
export type KpziMenuProps = Omit<KpziReactProps<KpziMenuElement, typeof menuProps>, 'aria-label'>;

/**
 * Props of the item adapter: derived from `menuItemProps`, plus standard HTML attributes. Listen
 * for `change` with `onChange` (checkbox and radio items).
 */
export type KpziMenuItemProps = KpziReactProps<KpziMenuItemElement, typeof menuItemProps>;

/** Thin React adapter for `<kpzi-menu>`. All behaviour lives in the Web Component. */
export const KpziMenu = createReactAdapter<KpziMenuElement, typeof menuProps, 'aria-label'>(
  'kpzi-menu',
  menuProps,
  'KpziMenu',
);

/** Thin React adapter for `<kpzi-menu-item>`. Use it inside `KpziMenu`. */
export const KpziMenuItem = createReactAdapter<KpziMenuItemElement, typeof menuItemProps>(
  'kpzi-menu-item',
  menuItemProps,
  'KpziMenuItem',
);

// Re-exported so the declaration output keeps the import that loads the JSX typings.
export type { KpziMenuItemJsxAttributes, KpziMenuJsxAttributes } from './jsx';
