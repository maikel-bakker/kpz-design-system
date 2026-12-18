// Test support for KPZ components: the Component Object Model base and Storybook helpers.
// Not part of the public package entry (`src/index.ts`); import from here in stories and tests.
export {
  KpzComponentObject,
  matchesName,
  normaliseText,
  pickOne,
  resolvedTheme,
  waitForObject,
} from './kpz-component-object';
export type { KpzFindOptions, KpzTheme, KpzUser } from './kpz-component-object';
export { inTheme } from './stories';
