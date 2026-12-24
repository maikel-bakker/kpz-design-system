import { expect, it } from 'vitest';
import { syncActionControl } from './action-control';

it('switches between a native button and link without replacing slotted content', () => {
  const container = document.createElement('div');
  const button = document.createElement('button');
  const slot = document.createElement('slot');
  button.append(slot);
  container.append(button);

  const link = syncActionControl(button, '#orders', false);
  expect(link.localName).toBe('a');
  expect(link.getAttribute('href')).toBe('#orders');
  expect(container.firstElementChild).toBe(link);
  expect(link.firstElementChild).toBe(slot);

  const disabledLink = syncActionControl(link, '#orders', true);
  expect(disabledLink).toBe(link);
  expect(link.hasAttribute('href')).toBe(false);
  expect(link.getAttribute('role')).toBe('link');

  const restored = syncActionControl(disabledLink, '', false);
  expect(restored).toBeInstanceOf(HTMLButtonElement);
  expect(restored.getAttribute('type')).toBe('button');
  expect(restored.firstElementChild).toBe(slot);
});
