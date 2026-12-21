/**
 * Shadow styles for <kpzi-navigation-drawer>.
 *
 * The visual styles are the HTML/CSS layer in `navigation-drawer.css`, shared unchanged with plain-HTML users.
 * This file adds only what needs shadow DOM or belongs to the component's behaviour (host display,
 * live regions). Write the reason next to each rule.
 */
import navigationDrawerLayerStyles from './navigation-drawer.css?inline';

/** The HTML/CSS layer, adopted first. */
export const navigationDrawerStyles: string = navigationDrawerLayerStyles;

/** Component-only rules, adopted after the layer. */
export const navigationDrawerHostStyles = `
:host {
  display: block;
  block-size: 100%;
}

:host([hidden]) {
  display: none;
}

/* Destinations remain light-DOM children so navigation-item can reuse its public behaviour. */
::slotted(kpzi-navigation-item) {
  display: block;
}

/*
 * Headings, section headings and dividers are light-DOM children, which the layer's classes can't
 * reach from the shadow root. These rules give them the layer's look without a page stylesheet.
 */
::slotted([slot='heading']) {
  margin: 0;
  /* The heading wrapper already pads it: no second padding from the section heading rule below. */
  padding: 0;
  font: inherit;
  color: inherit;
}

::slotted(:is(h2, h3, h4, h5, h6)) {
  box-sizing: border-box;
  margin: 0;
  padding-block: var(--kpzi-space-2);
  padding-inline: var(--kpzi-space-4);
  color: var(--kpzi-navigation-drawer-heading);
  font: var(--kpzi-navigation-drawer-heading-label);
  text-align: start;
}

::slotted(hr) {
  flex: none;
  box-sizing: border-box;
  inline-size: 100%;
  block-size: var(--kpzi-navigation-drawer-divider-width);
  margin-block: var(--kpzi-space-2);
  margin-inline: 0;
  border: 0;
  background: var(--kpzi-navigation-drawer-divider);
}

/* The slotted content is moved between the native dialog and aside; the layer styles the inner
   surface, while this host rule keeps a standard drawer visible in the layout. */
:host([mode='standard']) {
  display: block;
}

@media (forced-colors: active) {
  ::slotted(hr) {
    background: CanvasText;
  }
}
`;
