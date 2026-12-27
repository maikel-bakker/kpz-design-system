// Internal building blocks for KPZI elements. React helpers live in `./react` so this entry stays
// dependency-free.
export { KpziElement, KpziElementBase, defineElement } from './kpzi-element';
export type { KpziElementClass, KpziElementOptions } from './kpzi-element';
export { bool, num, oneOf, str, toAttributeName } from './props';
export type { AttributeName, PropDef, PropKey, PropKind, PropSchema, PropValues } from './props';
export { ExternalLabel } from './external-label';
export type { ExternalLabelOptions } from './external-label';
export {
  FormControlController,
  setFormAttribute,
  submitForm,
  submitImplicitly,
  submitOnEnter,
  warnHostAriaLabel,
} from './form-control';
export type {
  FormControlDescriptions,
  FormControlOptions,
  KpziFormValue,
  KpziNativeControl,
} from './form-control';
export { anchorPositioningHostStyles, anchorPositioningStyles, positionAnchor } from './anchor';
export type {
  KpziAnchorAlignment,
  KpziAnchorDisposer,
  KpziAnchorOptions,
  KpziAnchorPlacement,
  KpziAnchorSide,
} from './anchor';
export { OverlayTriggerController } from './overlay-trigger';
export type { KpziOverlayTriggerMode, KpziOverlayTriggerOptions } from './overlay-trigger';
export {
  TRIGGER_EXPANDED_VALUES,
  TRIGGER_POPUP_VALUES,
  isKpziTrigger,
  syncNativeTriggerState,
} from './trigger-state';
export { observeScroll } from './scroll';
export type { KpziScrollDisposer, KpziScrollOptions, KpziScrollState } from './scroll';
export { KpziComboboxController } from './combobox';
export type { KpziComboboxConfig, KpziComboboxOption } from './combobox';
export { KpziModalSurfaceController } from './modal-surface';
export type { KpziModalSurfaceOptions } from './modal-surface';
export { RovingFocusController } from './roving-focus';
export type { RovingFocusOptions } from './roving-focus';
