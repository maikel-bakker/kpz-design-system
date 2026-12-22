export const TRIGGER_EXPANDED_VALUES = ['', 'true', 'false'] as const;
export const TRIGGER_POPUP_VALUES = [
  '',
  'false',
  'true',
  'menu',
  'listbox',
  'tree',
  'grid',
  'dialog',
] as const;

export function syncNativeTriggerState(
  button: HTMLButtonElement,
  state: { expanded: string; haspopup: string },
): void {
  for (const name of ['expanded', 'haspopup'] as const) {
    if (state[name]) button.setAttribute(`aria-${name}`, state[name]);
    else button.removeAttribute(`aria-${name}`);
  }
}

/** Only these controls implement the forwarding contract; arbitrary custom elements do not. */
export const isKpziTrigger = (element: Element): boolean =>
  ['kpzi-button', 'kpzi-icon-button', 'kpzi-fab'].includes(element.localName);
