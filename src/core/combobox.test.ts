import { describe, expect, it } from 'vitest';
import { KpziComboboxController } from './combobox';

describe('KpziComboboxController', () => {
  it('owns listbox state, active descendant and manual selection', () => {
    const input = document.createElement('input');
    const listbox = document.createElement('div');
    const live = document.createElement('div');
    const option = document.createElement('button');
    option.id = 'option-0';
    option.setAttribute('role', 'option');
    listbox.append(option);
    const controller = new KpziComboboxController({ input, listbox, live });
    controller.options = [{ value: 'button', label: 'Button' }];
    controller.setOpen(true);
    expect(input.getAttribute('aria-expanded')).toBe('true');
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(input.getAttribute('aria-activedescendant')).toBe('option-0');
    expect(controller.choose()?.value).toBe('button');
    expect(input.getAttribute('aria-expanded')).toBe('false');
    controller.dispose();
  });

  it('announces result counts and clears active state when closed', () => {
    const input = document.createElement('input');
    const listbox = document.createElement('div');
    const live = document.createElement('div');
    const controller = new KpziComboboxController({ input, listbox, live });
    controller.options = [
      { value: 'one', label: 'One' },
      { value: 'two', label: 'Two' },
    ];
    expect(live.textContent).toBe('2 suggestions');
    controller.setOpen(true);
    controller.setOpen(false);
    expect(input.hasAttribute('aria-activedescendant')).toBe(false);
    controller.options = [];
    expect(live.textContent).toBe('No suggestions');
    controller.dispose();
  });
});
