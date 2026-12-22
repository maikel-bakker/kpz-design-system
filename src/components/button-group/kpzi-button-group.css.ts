/**
 * Shadow styles for <kpzi-button-group>.
 *
 * The HTML/CSS layer in `button-group.css` is shared with plain HTML. These rules cover host
 * display and the slotted controls that the shared stylesheet cannot select across the slot.
 */
import buttonGroupLayerStyles from './button-group.css?inline';

/** The HTML/CSS layer, adopted first. */
export const buttonGroupStyles: string = buttonGroupLayerStyles;

/** Component-only rules, adopted after the layer. */
export const buttonGroupHostStyles = `
:host {
  display: inline-block;
  max-inline-size: 100%;
}

:host([hidden]) {
  display: none;
}

/* Assigned elements must participate in the flex layout across the slot boundary. */
slot {
  display: contents;
}

/* Slotted controls, unlike ordinary descendants, need their flex rules at the slot boundary. */
.kpzi-button-group:not(.kpzi-button-group--connected) ::slotted(kpzi-button),
.kpzi-button-group:not(.kpzi-button-group--connected) ::slotted(kpzi-icon-button) {
  flex: 1 1 0;
  min-inline-size: var(--kpzi-button-group-min-item-width);
  transition: flex-grow var(--kpzi-button-group-transition-duration) var(--kpzi-button-group-transition-easing);
}
.kpzi-button-group:not(.kpzi-button-group--connected) ::slotted(kpzi-icon-button) {
  inline-size: calc(var(--kpzi-button-group-min-item-width) + var(--kpzi-button-group-gap));
  --kpzi-icon-button-group-width: 100%;
  --kpzi-icon-button-group-inline-inset: var(--kpzi-button-group-icon-inset);
}

/* Mirrors the native layer. Slot metadata is supplied by the component because Chromium
   does not support :has() inside :host(). */
.kpzi-button-group:not(.kpzi-button-group--connected)[data-text] {
  display: inline-grid;
  grid-auto-flow: column;
  --kpzi-group-control-min: max(var(--kpzi-button-group-min-item-width), calc(var(--kpzi-button-md-padding-inline) * 2 + var(--kpzi-button-border-width) * 2));
  grid-auto-columns: minmax(max(0px, calc(var(--kpzi-group-control-min) - var(--kpzi-button-group-press-reserve))), 1fr);
  padding-inline: calc(var(--kpzi-group-count) * var(--kpzi-button-group-press-reserve) / 2);
  --kpzi-group-count: 2;
  --kpzi-group-ratio: 0.0909;
  --kpzi-group-pressed: 0;
}
.kpzi-button-group:not(.kpzi-button-group--connected)[data-text][data-count="3"] {
  --kpzi-group-count: 3;
  --kpzi-group-ratio: 0.0625;
}
.kpzi-button-group:not(.kpzi-button-group--connected)[data-text][data-count="4"] {
  --kpzi-group-count: 4;
  --kpzi-group-ratio: 0.0476;
}
.kpzi-button-group:not(.kpzi-button-group--connected)[data-text][data-count="5"] {
  --kpzi-group-count: 5;
  --kpzi-group-ratio: 0.0385;
}
.kpzi-button-group:not(.kpzi-button-group--connected)[data-text] ::slotted(*) {
  position: relative;
  max-inline-size: none;
  --kpzi-group-step: max(0px, min(calc((100% + var(--kpzi-button-group-press-reserve)) * var(--kpzi-group-ratio)), calc(var(--kpzi-button-group-press-reserve) - var(--kpzi-border-width-thin)), calc(100% + var(--kpzi-button-group-press-reserve) - var(--kpzi-group-control-min))));
  --kpzi-group-on: clamp(0, var(--kpzi-group-pressed), 1);
  --kpzi-group-current: max(0, calc(1 - max(var(--kpzi-group-index) - var(--kpzi-group-pressed), var(--kpzi-group-pressed) - var(--kpzi-group-index))));
  inline-size: calc(100% + var(--kpzi-button-group-press-reserve) + var(--kpzi-group-step) * var(--kpzi-group-on) * (var(--kpzi-group-current) * var(--kpzi-group-count) - 1));
  inset-inline-start: calc(var(--kpzi-button-group-press-reserve) * (var(--kpzi-group-index) - 1 - var(--kpzi-group-count) / 2) + var(--kpzi-group-step) * var(--kpzi-group-on) * (max(0, min(1, var(--kpzi-group-index) - var(--kpzi-group-pressed))) * var(--kpzi-group-count) - (var(--kpzi-group-index) - 1)));
  transition: inline-size var(--kpzi-button-group-transition-duration) var(--kpzi-button-group-transition-easing), inset-inline-start var(--kpzi-button-group-transition-duration) var(--kpzi-button-group-transition-easing);
}
.kpzi-button-group ::slotted(:nth-child(1)) { --kpzi-group-index: 1; }
.kpzi-button-group ::slotted(:nth-child(2)) { --kpzi-group-index: 2; }
.kpzi-button-group ::slotted(:nth-child(3)) { --kpzi-group-index: 3; }
.kpzi-button-group ::slotted(:nth-child(4)) { --kpzi-group-index: 4; }
.kpzi-button-group ::slotted(:nth-child(5)) { --kpzi-group-index: 5; }
.kpzi-button-group[data-text][data-pointer-active="1"], .kpzi-button-group[data-text][data-key-active="1"] { --kpzi-group-pressed: 1; }
.kpzi-button-group[data-text][data-pointer-active="2"], .kpzi-button-group[data-text][data-key-active="2"] { --kpzi-group-pressed: 2; }
.kpzi-button-group[data-text][data-pointer-active="3"], .kpzi-button-group[data-text][data-key-active="3"] { --kpzi-group-pressed: 3; }
.kpzi-button-group[data-text][data-pointer-active="4"], .kpzi-button-group[data-text][data-key-active="4"] { --kpzi-group-pressed: 4; }
.kpzi-button-group[data-text][data-pointer-active="5"], .kpzi-button-group[data-text][data-key-active="5"] { --kpzi-group-pressed: 5; }

.kpzi-button-group:not(.kpzi-button-group--connected) ::slotted(:active:not(:disabled):not([loading])) {
  flex-grow: 1.2;
}

/* Keyboard presses need an explicit state: :active is not set by Chromium for native buttons. */
.kpzi-button-group:not(.kpzi-button-group--connected)[data-key-active="1"] ::slotted(:nth-child(1):not(:disabled):not([loading])),
.kpzi-button-group:not(.kpzi-button-group--connected)[data-key-active="2"] ::slotted(:nth-child(2):not(:disabled):not([loading])),
.kpzi-button-group:not(.kpzi-button-group--connected)[data-key-active="3"] ::slotted(:nth-child(3):not(:disabled):not([loading])),
.kpzi-button-group:not(.kpzi-button-group--connected)[data-key-active="4"] ::slotted(:nth-child(4):not(:disabled):not([loading])),
.kpzi-button-group:not(.kpzi-button-group--connected)[data-key-active="5"] ::slotted(:nth-child(5):not(:disabled):not([loading])) {
  flex-grow: 1.2;
}

.kpzi-button-group--connected ::slotted(:not(:first-child)) {
  --kpzi-group-start-start: 0px;
  --kpzi-group-end-start: 0px;
}
.kpzi-button-group--connected ::slotted(:not(:last-child)) {
  --kpzi-group-start-end: 0px;
  --kpzi-group-end-end: 0px;
}
.kpzi-button-group--connected ::slotted(*) {
  --kpzi-icon-button-group-inset: 0px;
}

/* A focused child's ring must paint above the adjacent slotted hosts. */
::slotted(:focus-within) {
  position: relative;
  z-index: 1;
}
`;
