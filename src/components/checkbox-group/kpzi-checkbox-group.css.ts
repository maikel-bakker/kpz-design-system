/**
 * Shadow styles for <kpzi-checkbox-group>.
 *
 * The visual styles are the HTML/CSS layer in `checkbox-group.css`, shared unchanged with plain-HTML users.
 * This file adds only what needs shadow DOM or belongs to the component's behaviour (host display,
 * live regions). Write the reason next to each rule.
 */
import checkboxGroupLayerStyles from './checkbox-group.css?inline';
import checkboxStyles from '../checkbox/checkbox.css?inline';

/** The HTML/CSS layer, adopted first. */
export const checkboxGroupStyles: string = `${checkboxStyles}\n${checkboxGroupLayerStyles}`;

/** Component-only rules, adopted after the layer. */
export const checkboxGroupHostStyles = `
:host {
  display: block;
  max-width: 100%;
}

:host([hidden]) {
  display: none;
}
`;
