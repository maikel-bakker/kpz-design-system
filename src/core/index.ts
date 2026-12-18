// Internal building blocks for KPZ elements. React helpers live in `./react` so this entry stays
// dependency-free.
export { KpzElement, KpzElementBase, defineElement } from './kpz-element';
export type { KpzElementClass, KpzElementOptions } from './kpz-element';
export { bool, oneOf, str, toAttributeName } from './props';
export type { AttributeName, PropDef, PropKey, PropKind, PropSchema, PropValues } from './props';
