import { describe, expect, it } from 'vitest';
import './index';

describe('package root', () => {
  it('registers the related controls and overlays', () => {
    for (const tag of [
      'kpzi-icon',
      'kpzi-button',
      'kpzi-split-button',
      'kpzi-icon-button',
      'kpzi-fab',
      'kpzi-fab-menu',
      'kpzi-fab-menu-item',
      'kpzi-menu',
      'kpzi-popover',
      'kpzi-dialog',
      'kpzi-sheet',
      'kpzi-tooltip',
      'kpzi-snackbar',
    ]) {
      expect(customElements.get(tag), tag).toBeDefined();
      expect(document.createElement(tag).shadowRoot, tag).not.toBeNull();
    }
  });
});
