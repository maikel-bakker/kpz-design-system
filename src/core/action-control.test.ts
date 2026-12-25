import { describe, expect, it } from 'vitest';
import '../components/button/index';
import '../components/button-group/index';
import { syncActionControl } from './action-control';

it('switches between a native button and link without replacing slotted content', () => {
  const container = document.createElement('div');
  const button = document.createElement('button');
  const slot = document.createElement('slot');
  button.append(slot);
  container.append(button);

  const link = syncActionControl(button, { href: '#orders', disabled: false });
  expect(link.localName).toBe('a');
  expect(link.getAttribute('href')).toBe('#orders');
  expect(container.firstElementChild).toBe(link);
  expect(link.firstElementChild).toBe(slot);

  const disabledLink = syncActionControl(link, { href: '#orders', disabled: true });
  expect(disabledLink).toBe(link);
  expect(link.hasAttribute('href')).toBe(false);
  expect(link.getAttribute('role')).toBe('link');

  const restored = syncActionControl(disabledLink, { href: '', disabled: false });
  expect(restored).toBeInstanceOf(HTMLButtonElement);
  expect(restored.getAttribute('type')).toBe('button');
  expect(restored.firstElementChild).toBe(slot);
});

describe('Tab stops', () => {
  const href = '#orders';
  const link = () => syncActionControl(document.createElement('button'), { href, disabled: false });

  it('keeps a loading link focusable', () => {
    const control = syncActionControl(link(), { href, disabled: false, loading: true });
    expect(control.hasAttribute('href')).toBe(false);
    expect(control.tabIndex).toBe(0);
  });

  it('leaves a tabindex set from outside alone while loading', () => {
    const control = link();
    control.tabIndex = -1;
    syncActionControl(control, { href, disabled: false, loading: true });
    expect(control.getAttribute('tabindex')).toBe('-1');
    syncActionControl(control, { href, disabled: false });
    expect(control.getAttribute('tabindex')).toBe('-1');
  });

  it('takes the Tab stop from a disabled link and gives it back', () => {
    const control = link();
    syncActionControl(control, { href, disabled: true, tabStop: true });
    expect(control.hasAttribute('tabindex')).toBe(false);
    syncActionControl(control, { href, disabled: false, tabStop: true });
    expect(control.getAttribute('tabindex')).toBe('0');
  });
});

it('keeps a loading link in a button group and in static markup focusable', () => {
  const host = document.createElement('div');
  document.body.append(host);
  host.innerHTML = `
    <kpzi-button href="#a" loading>A</kpzi-button>
    <kpzi-button-group label="Pages"><kpzi-button href="#b" loading>B</kpzi-button></kpzi-button-group>`;
  for (const button of host.querySelectorAll('kpzi-button')) {
    const control = () => button.shadowRoot!.querySelector<HTMLElement>('[part="button"]')!;
    expect(control().getAttribute('tabindex')).toBe('0');
    button.focus();
    button.loading = false;
    expect(control().matches(':focus')).toBe(true);
    expect(control().getAttribute('tabindex')).toBe('0');
  }
  host.remove();
});
