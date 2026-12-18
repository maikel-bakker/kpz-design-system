import type { StorybookConfig } from '@storybook/react-vite';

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
          'Motion and focus',
          'Themes',
          'Token reference',
        ],
        'Components',
      ],
    },
  ],
  staticDirs: [{ from: './brand', to: '/brand' }],
};

export default config;
