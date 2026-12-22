import { describe, expect, it } from 'vitest';
import { isKpziTrigger, syncNativeTriggerState } from './trigger-state';

describe('trigger state forwarding', () => {
  it('updates and removes both native ARIA attributes', () => {
    const button = document.createElement('button');
    syncNativeTriggerState(button, { expanded: 'false', haspopup: 'menu' });
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(button.getAttribute('aria-haspopup')).toBe('menu');
    syncNativeTriggerState(button, { expanded: 'true', haspopup: 'dialog' });
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(button.getAttribute('aria-haspopup')).toBe('dialog');
    syncNativeTriggerState(button, { expanded: '', haspopup: '' });
    expect(button.hasAttribute('aria-expanded')).toBe(false);
    expect(button.hasAttribute('aria-haspopup')).toBe(false);
  });

  it('recognizes only controls that implement the forwarding contract', () => {
    for (const tag of ['kpzi-button', 'kpzi-icon-button', 'kpzi-fab']) {
      expect(isKpziTrigger(document.createElement(tag))).toBe(true);
    }
    expect(isKpziTrigger(document.createElement('other-button'))).toBe(false);
    expect(isKpziTrigger(document.createElement('button'))).toBe(false);
  });
});
