import type { Decorator, Preview } from '@storybook/react';
import '../src/styles/global.css';
import '../src/styles/components.css';
import { kpzDarkTheme, kpzLightTheme, prefersDark } from './kpz-storybook-themes';

type KpzTheme = 'system' | 'light' | 'dark';

/**
 * Applies the toolbar theme to the preview document. `system` removes the attribute so the
 * tokens follow the operating system (`color-scheme: light dark`).
 */
const withKpzTheme: Decorator = (Story, context) => {
  const theme = (context.globals.kpzTheme ?? 'system') as KpzTheme;
  const root = document.documentElement;
  if (theme === 'system') delete root.dataset.kpzTheme;
  else root.dataset.kpzTheme = theme;
  return Story();
};

const preview: Preview = {
  parameters: {
    layout: 'centered',
    controls: { expanded: true },
    a11y: { test: 'todo' },
    // Docs pages follow the OS preference, like the Storybook UI. Reload to pick up an OS change.
    docs: { theme: prefersDark() ? kpzDarkTheme : kpzLightTheme },
    backgrounds: {
      options: { canvas: { name: 'Canvas', value: 'var(--kpz-color-canvas)' } },
    },
  },
  globalTypes: {
    kpzTheme: {
      description: 'KPZ colour theme',
      toolbar: {
        title: 'Theme',
        icon: 'contrast',
        items: [
          { value: 'system', title: 'System' },
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    backgrounds: { value: 'canvas' },
    kpzTheme: 'system',
  },
  decorators: [withKpzTheme],
};

export default preview;
