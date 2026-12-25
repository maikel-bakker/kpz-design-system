export interface ActionControlState {
  /** The destination. Empty renders a `<button>`. */
  href: string;
  disabled: boolean;
  loading?: boolean;
  /** Always give the control an explicit Tab stop, as a button group does. */
  tabStop?: boolean;
}

/**
 * Updates the native control behind Button and Icon button, and replaces it when `href` is added or
 * removed. A disabled or loading link has no `href`, so it cannot navigate; `role="link"` keeps it
 * a link. A loading one stays focusable, as a loading button does. A `tabindex` set from outside,
 * such as the toolbar's, is left alone.
 */
export function syncActionControl(
  control: HTMLButtonElement | HTMLAnchorElement,
  { href, disabled, loading = false, tabStop = false }: ActionControlState,
): HTMLButtonElement | HTMLAnchorElement {
  const focused = control.matches(':focus');
  const original = control;
  if (control instanceof HTMLAnchorElement !== Boolean(href)) {
    control = href ? document.createElement('a') : document.createElement('button');
    control.setAttribute('part', 'button');
    const tabIndex = original.getAttribute('tabindex');
    if (tabIndex !== null) control.setAttribute('tabindex', tabIndex);
    control.append(...original.childNodes);
    original.replaceWith(control);
  }

  if (control instanceof HTMLButtonElement) {
    control.type = 'button';
    control.disabled = disabled;
  } else if (disabled || loading) {
    if (disabled) control.removeAttribute('tabindex');
    else tabStop = true;
    control.removeAttribute('href');
    control.setAttribute('role', 'link');
  } else {
    control.removeAttribute('role');
    control.setAttribute('href', href);
  }

  const isDisabledLink = Boolean(href) && disabled;
  if (tabStop && !isDisabledLink && !control.hasAttribute('tabindex')) control.tabIndex = 0;

  if (focused && control !== original) control.focus();
  return control;
}
