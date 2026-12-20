// Test support for KPZI components: the Component Object Model base and Storybook helpers.
// Not part of the public package entry (`src/index.ts`); import from here in stories and tests.
export {
  deepActiveElement,
  KpziComponentObject,
  matchesName,
  normaliseText,
  pickOne,
  resolvedTheme,
  waitForObject,
} from './kpzi-component-object';
export type { KpziFindOptions, KpziTheme, KpziUser } from './kpzi-component-object';
export { tokenColor } from './rendered';
export { inDirection, inTheme } from './stories';
export type { KpziDirection } from './stories';
