import tabsLayerStyles from './tabs.css?inline';

export const TABS_VARIANTS = ['primary', 'secondary'] as const;
export const TABS_ACTIVATIONS = ['automatic', 'manual'] as const;
export const tabsStyles: string = tabsLayerStyles;

export const tabsHostStyles = `
:host { display: block; }
:host([hidden]) { display: none; }
`;

export const tabsChildHostStyles = `
:host { display: block; }
:host([hidden]) { display: none; }
`;

export const tabHostStyles = `
:host { display: block; flex: 1 1 0; min-inline-size: 0; }
:host([data-scrollable]) { flex: 0 0 auto; }
:host([hidden]) { display: none; }
:host(:focus-visible) {
  outline: var(--kpzi-tabs-focus-ring-width) solid var(--kpzi-tabs-focus-ring-color);
  outline-offset: var(--kpzi-tabs-focus-ring-offset);
}
`;
