import { addons } from 'storybook/manager-api';
import { kpzDarkTheme, kpzLightTheme, prefersDark } from './kpz-storybook-themes';

// The Storybook UI follows the operating system's light or dark preference, including when it
// changes while Storybook is open.
const applyTheme = () => addons.setConfig({ theme: prefersDark() ? kpzDarkTheme : kpzLightTheme });

applyTheme();
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
