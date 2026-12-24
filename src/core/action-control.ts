/** Updates the native control behind Button and Icon button. */
export function syncActionControl(
  control: HTMLButtonElement | HTMLAnchorElement,
  href: string,
  disabled: boolean,
  loading = false,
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
    if (loading && !disabled) control.tabIndex = 0;
    else control.removeAttribute('tabindex');
    control.removeAttribute('href');
    control.setAttribute('role', 'link');
  } else {
    if (control.hasAttribute('role')) control.removeAttribute('tabindex');
    control.removeAttribute('role');
    control.setAttribute('href', href);
  }

  if (focused && control !== original) control.focus();
  return control;
}
