import type { Decorator, Preview } from '@storybook/react';
import '../src/styles/fonts.css';
import '../src/styles/tokens.css';
import '../src/styles/components.css';
import './canvas.css';
import './specimens.css';
import { setAnchorPositioningSupport } from '../src/core/anchor';
import { kpziDarkTheme, kpziLightTheme, prefersDark } from './kpzi-storybook-themes';

type KpziTheme = 'system' | 'light' | 'dark';
type KpziDirection = 'ltr' | 'rtl';
type KpziAnchoring = 'native' | 'fallback';

/**
 * `VITE_KPZI_ANCHORING=fallback` starts every story with the positioning fallback forced on, so
 * the overlay interaction tests can run through it in engines that support anchor positioning
 * (#118): `VITE_KPZI_ANCHORING=fallback npm run test-storybook`.
 */
const defaultAnchoring: KpziAnchoring =
  import.meta.env.VITE_KPZI_ANCHORING === 'fallback' ? 'fallback' : 'native';

/**
 * Applies the toolbar theme to the preview document. `system` removes the attribute so the
 * tokens follow the operating system (`color-scheme: light dark`).
 */
const withKpziTheme: Decorator = (Story, context) => {
  const theme = (context.globals.kpziTheme ?? 'system') as KpziTheme;
  const root = document.documentElement;
  if (theme === 'system') delete root.dataset.kpziTheme;
  else root.dataset.kpziTheme = theme;
  return Story();
};

/**
 * Applies the toolbar text direction to the preview document. Logical properties in the CSS layer
 * flip with it, including inside shadow roots, which inherit `direction` from the host.
 */
const withKpziDirection: Decorator = (Story, context) => {
  document.documentElement.dir = (context.globals.kpziDirection ?? 'ltr') as KpziDirection;
  return Story();
};

/**
 * Chooses how overlays are positioned: CSS anchor positioning where the browser supports it, or
 * the JavaScript fallback that browsers without it get. Overlays bind when they connect, so the
 * choice applies to the story rendered after it changes.
 */
const withKpziAnchoring: Decorator = (Story, context) => {
  const anchoring = (context.globals.kpziAnchoring ?? defaultAnchoring) as KpziAnchoring;
  setAnchorPositioningSupport(anchoring === 'fallback' ? false : undefined);
  return Story();
};

const preview: Preview = {
  parameters: {
    layout: 'centered',
    controls: { expanded: true },
    // Axe violations fail the story's test, in the light and the dark run (vitest.config.ts).
    // Exceptions: one rule per story in parameters.a11y.config.rules, with the reason and a linked
    // issue on the line above (`npm run lint-a11y` fails without the link).
    a11y: { test: 'error' },
    // Docs pages follow the OS preference, like the Storybook UI. Reload to pick up an OS change.
    docs: { theme: prefersDark() ? kpziDarkTheme : kpziLightTheme },
    backgrounds: {
      options: { canvas: { name: 'Canvas', value: 'var(--kpzi-color-canvas)' } },
    },
  },
  globalTypes: {
    kpziTheme: {
      description: 'KPZI colour theme',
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
    kpziDirection: {
      description: 'Text direction',
      toolbar: {
        title: 'Direction',
        icon: 'transfer',
        items: [
          { value: 'ltr', title: 'Left to right' },
          { value: 'rtl', title: 'Right to left' },
        ],
        dynamicTitle: true,
      },
    },
    kpziAnchoring: {
      description: 'Overlay positioning: native CSS anchor positioning or the JavaScript fallback',
      toolbar: {
        title: 'Anchoring',
        icon: 'location',
        items: [
          { value: 'native', title: 'Native (where supported)' },
          { value: 'fallback', title: 'Fallback (forced)' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    backgrounds: { value: 'canvas' },
    kpziTheme: 'system',
    kpziDirection: 'ltr',
    kpziAnchoring: defaultAnchoring,
  },
  decorators: [withKpziTheme, withKpziDirection, withKpziAnchoring],
};

export default preview;
