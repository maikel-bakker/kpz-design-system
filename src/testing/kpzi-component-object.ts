import { userEvent, waitFor } from 'storybook/test';

/**
 * Component Object Model for KPZI components.
 *
 * A component object wraps one rendered instance of a KPZI Web Component (its host element) and
 * exposes what a user can see and do with it: state getters (disabled, loading, focused, theme)
 * and actions (click, keyboard). Tests talk to the object, never to the shadow DOM directly, so a
 * change to a component's internals is fixed in one place instead of in every test.
 *
 * Component objects are shared by Storybook play functions and by any later test (Vitest browser
 * tests, portable stories, app-level tests). They hold no assertions: tests own `expect`.
 * Actions go through the injected user-event instance so that, in Storybook, every step shows up
 * in the Interactions panel. Pass the play function's `userEvent` to the constructor or finder.
 *
 * Rules:
 * - One object per component, next to it: `src/components/<name>/kpzi-<name>.object.ts`.
 * - Find hosts the way a user would: by accessible name, never by internal class names.
 * - Interact with what a user actually hits (the inner native control), not with the host.
 * - Getters read live state; nothing is cached, so one object stays valid across re-renders of
 *   the same host element.
 */

/** A user-event instance: the play function's `userEvent`, or `userEvent.setup()` elsewhere. */
export type KpziUser = ReturnType<typeof userEvent.setup>;

/** The two KPZI colour themes. */
export type KpziTheme = 'light' | 'dark';

export interface KpziFindOptions {
  /** User-event instance for actions. Defaults to a fresh `userEvent.setup()`. */
  user?: KpziUser;
  /** How long `find*` waits for the element to appear. Default 1000 ms. */
  timeout?: number;
}

export abstract class KpziComponentObject<Host extends HTMLElement> {
  readonly host: Host;
  protected readonly user: KpziUser;

  constructor(host: Host, user: KpziUser = userEvent.setup()) {
    this.host = host;
    this.user = user;
  }

  /** The component's open shadow root. Throws if the element has not been upgraded. */
  protected get shadow(): ShadowRoot {
    const root = this.host.shadowRoot;
    if (!root) {
      throw new Error(
        `<${this.host.localName}> has no shadow root. Is the element registered (import its index.ts)?`,
      );
    }
    return root;
  }

  /** True while focus is on this component (the host, or a node inside its shadow root). */
  get isFocused(): boolean {
    const root = this.host.getRootNode() as Document | ShadowRoot;
    return root.activeElement === this.host;
  }

  /** The theme this instance renders in (see `resolvedTheme`). */
  get theme(): KpziTheme {
    return resolvedTheme(this.host);
  }
}

/**
 * The theme an element renders in, from its computed `color-scheme`: forced by `data-kpzi-theme`
 * on an ancestor, otherwise (`light dark`) the operating-system preference.
 */
export function resolvedTheme(element: Element): KpziTheme {
  const scheme = getComputedStyle(element).colorScheme;
  const hasDark = scheme.includes('dark');
  const hasLight = scheme.includes('light');
  if (hasDark && !hasLight) return 'dark';
  if (hasLight && !hasDark) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/** Normalises text the way accessible names are compared: trimmed, inner whitespace collapsed. */
export function normaliseText(text: string | null | undefined): string {
  return (text ?? '').replace(/\s+/g, ' ').trim();
}

/** True when `actual` matches an exact string or a regular expression. */
export function matchesName(actual: string, expected: string | RegExp): boolean {
  return typeof expected === 'string' ? actual === expected : expected.test(actual);
}

/**
 * Returns the single item whose name matches, or throws an error listing the names that were
 * found, so a failing test says what was on the page instead of "element not found".
 */
export function pickOne<T>(
  items: readonly T[],
  nameOf: (item: T) => string,
  expected: string | RegExp,
  what: string,
): T {
  const matches = items.filter((item) => matchesName(nameOf(item), expected));
  if (matches.length === 1) return matches[0];
  const found = items.map((item) => `"${nameOf(item)}"`).join(', ') || 'none';
  const problem = matches.length === 0 ? 'No' : `${matches.length}`;
  throw new Error(`${problem} ${what} named ${String(expected)}. Found: ${found}.`);
}

/** Waits (with Testing Library's `waitFor`) until `get` stops throwing, then returns its result. */
export function waitForObject<T>(get: () => T, timeout = 1000): Promise<T> {
  return waitFor(get, { timeout });
}
