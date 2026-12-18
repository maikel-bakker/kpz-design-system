import { create } from 'storybook/theming';

/**
 * Storybook UI themes in KPZI colours (values from the semantic tokens in src/styles/tokens.css,
 * light and dark). Shared by the manager (sidebar, toolbar) and the docs pages.
 */
const brand = {
  brandTitle: 'Karpouzi Design System',
  brandUrl: './',
  brandTarget: '_self',
};

export const kpziLightTheme = create({
  base: 'light',
  ...brand,
  // Brand logo exported from Figma: "Karpouzi Logo Explorations" → Karpouzi / Horizontal.
  // Served from ./brand via staticDirs in main.ts.
  brandImage: './brand/karpouzi-logo.svg',
  colorPrimary: '#6750A4',
  colorSecondary: '#6750A4',
  appBg: '#F3EDF7',
  appContentBg: '#FFFBFE',
  appPreviewBg: '#FFFBFE',
  appBorderColor: '#CAC4D0',
  barBg: '#FFFBFE',
  textColor: '#1D1B20',
  textMutedColor: '#49454F',
});

export const kpziDarkTheme = create({
  base: 'dark',
  ...brand,
  // Same logo with a light wordmark, so it reads on the dark sidebar.
  brandImage: './brand/karpouzi-logo-dark.svg',
  colorPrimary: '#D0BCFF',
  colorSecondary: '#D0BCFF',
  appBg: '#211F26',
  appContentBg: '#141218',
  appPreviewBg: '#141218',
  appBorderColor: '#49454F',
  barBg: '#141218',
  barSelectedColor: '#D0BCFF',
  textColor: '#E6E0E9',
  textMutedColor: '#CAC4D0',
});

export const prefersDark = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
