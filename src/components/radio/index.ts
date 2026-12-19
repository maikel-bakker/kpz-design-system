import { defineElement } from '../../core';
import { KpziRadio } from './kpzi-radio';
import { KpziRadioGroup } from './kpzi-radio-group';
import { KPZI_RADIO_GROUP_TAG, KPZI_RADIO_TAG } from './radio-internals';

export { KpziRadio } from './kpzi-radio';
export { KpziRadioGroup, KPZI_RADIO_GROUP_DEFAULT_ORIENTATION } from './kpzi-radio-group';
export type { KpziRadioGroupOrientation } from './kpzi-radio-group';
export { KPZI_RADIO_DEFAULT_VALUE } from './radio-internals';
// Re-exported so the declaration output keeps the import that loads the JSX typings.
export type { KpziRadioGroupJsxAttributes, KpziRadioJsxAttributes } from './jsx';

export { KPZI_RADIO_GROUP_TAG, KPZI_RADIO_TAG };

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate
// bundles). The group first, so radios that upgrade after it find it ready.
defineElement(KPZI_RADIO_GROUP_TAG, KpziRadioGroup);
defineElement(KPZI_RADIO_TAG, KpziRadio);
