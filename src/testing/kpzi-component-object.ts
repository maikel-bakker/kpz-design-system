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
 * - Real input only: every action goes through `this.user`. No `new KeyboardEvent()`,
 *   `dispatchEvent` or `fireEvent` (ESLint rejects them): they skip focus and default actions.
 * - Override `focusTarget` when the host delegates focus, so `isFocused` checks the control.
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

  // ---- Focus ----
  //
  // Keyboard tests assert where focus is, after every focus or keyboard step, with these getters
  // (`.agents/skills/interaction-testing/SKILL.md`, "Focus"). They follow focus into shadow roots,
  // so "focus is on the host" (which `document.activeElement` reports for any focused shadow
  // descendant, and for a `delegatesFocus` host with nothing focusable inside) never passes for
  // "focus is on the control".

  /**
   * The element that holds keyboard focus when this component is focused: the inner native
   * control a user operates. Defaults to the host; objects whose host delegates focus override it.
   */
  protected get focusTarget(): Element {
    return this.host;
  }

  /** The element keyboard focus is on anywhere in the document, followed into shadow roots. */
  get focusedElement(): Element | null {
    return deepActiveElement(this.host.ownerDocument);
  }

  /** True while keyboard focus is on this component's control (`focusTarget`), through shadow roots. */
  get isFocused(): boolean {
    return this.focusedElement === this.focusTarget;
  }

  /**
   * True while focus is anywhere inside this component: on the host, in its shadow root, on its
   * light-DOM children, or inside the shadow root of a nested component.
   */
  get containsFocus(): boolean {
    return containsNode(this.host, this.focusedElement);
  }

  /** True when the control (`focusTarget`) shows the keyboard focus indicator (`:focus-visible`). */
  get isFocusVisible(): boolean {
    return this.focusTarget.matches(':focus-visible');
  }

  // ---- Naming and external labels ----

  /**
   * The accessible name of an inner control: `aria-labelledby` (an external label), then
   * `aria-label`, then its own label text.
   */
  protected accessibleNameOf(control: Element, own: string | null | undefined): string {
    const ids = control.getAttribute('aria-labelledby')?.split(/\s+/) ?? [];
    const referenced = ids.map((id) => {
      const element = this.shadow.getElementById(id);
      const slot = element?.querySelector('slot');
      return slot
        ? slot
            .assignedNodes({ flatten: true })
            .map((node) => node.textContent)
            .join('')
        : (element?.getAttribute('aria-label') ?? element?.textContent);
    });
    return normaliseText(referenced.join(' ') || control.getAttribute('aria-label') || own);
  }

  /** Focuses the control and presses Enter on it. */
  async pressEnterOnControl(): Promise<void> {
    (this.focusTarget as HTMLElement).focus();
    await this.user.keyboard('{Enter}');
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

/**
 * The focused element, following focus into open shadow roots: the element a keyboard user is
 * on, rather than the shadow host `document.activeElement` stops at.
 */
export function deepActiveElement(root: Document | ShadowRoot = document): Element | null {
  let active = root.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  return active;
}

/** True when `node` is `container` or inside it, crossing shadow boundaries upwards. */
function containsNode(container: Node, node: Node | null): boolean {
  while (node) {
    if (node === container) return true;
    node = node instanceof ShadowRoot ? node.host : node.parentNode;
  }
  return false;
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
