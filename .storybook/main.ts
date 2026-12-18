import type { StorybookConfig } from '@storybook/react-vite';
import { mergeConfig } from 'vite';

const config: StorybookConfig = {
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-a11y', '@storybook/addon-docs', '@storybook/addon-vitest'],
  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
  // Sidebar order: the introduction, then foundations in reading order, then components.
  storySorts: [
    {
      order: [
        'Introduction',
        'Foundations',
        [
          'Colour',
          'Typography',
          'Spacing and shape',
          'Layout',
          'Elevation and layering',
          'Motion and focus',
          'Icons',
          'Themes',
          'Token reference',
        ],
        'Components',
      ],
    },
  ],
  staticDirs: [{ from: './brand', to: '/brand' }],
  // The production build minifies CSS with Lightning CSS, which lowers `light-dark()` for older
  // browsers into `--lightningcss-light` / `--lightningcss-dark` variables. Those resolve where each
  // token is declared (`:root`), so a section with `data-kpzi-theme` would follow the OS theme
  // instead. Target the browsers KPZI requires (they support `light-dark()`, see
  // `.agents/design-system/foundations.md`) so the function is kept as written.
  viteFinal: (viteConfig) =>
    mergeConfig(viteConfig, {
      build: { cssTarget: ['chrome123', 'edge123', 'firefox120', 'safari17.5'] },
    }),
};

export default config;
