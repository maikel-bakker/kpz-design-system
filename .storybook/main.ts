import type { StorybookConfig } from '@storybook/react-vite';
import remarkGfm from 'remark-gfm';
import { mergeConfig } from 'vite';
import { browserTargets } from '../scripts/browser-targets.mjs';

const config: StorybookConfig = {
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(ts|tsx)'],
  addons: [
    '@storybook/addon-a11y',
    // MDX 3 parses only CommonMark; remark-gfm adds the GitHub tables the docs pages use.
    {
      name: '@storybook/addon-docs',
      options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } } },
    },
    '@storybook/addon-vitest',
    // The Visual tab and overview page (packages/visual-regression, prototype for #34), in the dev server only.
    {
      name: 'storybook-visual-regression-prototype',
      options: { configFile: 'visual.config.mjs' },
    },
  ],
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
  // instead. Target the browsers KPZI supports (package.json "browserslist", Baseline widely
  // available; they all support `light-dark()`) so the function is kept as written.
  viteFinal: (viteConfig) =>
    mergeConfig(viteConfig, {
      build: { cssTarget: browserTargets() },
    }),
};

export default config;
