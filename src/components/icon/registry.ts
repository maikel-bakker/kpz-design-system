/**
 * The icon registry behind `<kpzi-icon name="…">`.
 *
 * Every icon module (`@kpzi/design-system/icons/<name>`) registers its glyph here when it is
 * imported, so an app ships only the icons it imports. Apps can register their own icons with
 * `registerIcon` too. Elements that render a name before its module has loaded update when it is
 * registered.
 *
 * The registry lives on `globalThis` under a `Symbol.for` key, so two copies of the package on one
 * page (duplicate bundles, micro-frontends) still share one set of icons.
 */

/** One icon: a single path in the Material Symbols 960-unit box (`viewBox="0 -960 960 960"`). */
export interface KpziIconDefinition {
  /** The `d` attribute of the icon's only path. Drawn with `fill: currentColor`. */
  readonly path: string;
  /** Directional icon (arrows, chevrons, back, forward, send): flipped right-to-left. */
  readonly mirror?: boolean;
}

type Listener = (name: string) => void;

interface Registry {
  readonly icons: Map<string, KpziIconDefinition>;
  readonly listeners: Set<Listener>;
}

const REGISTRY_KEY = Symbol.for('kpzi.icons');

function registry(): Registry {
  const scope = globalThis as typeof globalThis & { [REGISTRY_KEY]?: Registry };
  scope[REGISTRY_KEY] ??= { icons: new Map(), listeners: new Set() };
  return scope[REGISTRY_KEY];
}

/** The `viewBox` every KPZI icon is drawn in. */
export const KPZI_ICON_VIEW_BOX = '0 -960 960 960';

/**
 * Registers (or replaces) the icon called `name` and returns its definition. Names are
 * kebab-case; the KPZI set uses the Material Symbols names (`arrow-back`).
 */
export function registerIcon(name: string, definition: KpziIconDefinition): KpziIconDefinition {
  const { icons, listeners } = registry();
  icons.set(name, definition);
  for (const listener of listeners) listener(name);
  return definition;
}

/** The registered icon called `name`, or `undefined` when its module has not been imported. */
export function getIcon(name: string): KpziIconDefinition | undefined {
  return registry().icons.get(name);
}

/** Calls `listener` with the name of every icon registered from now on. Returns the unsubscribe. */
export function onIconRegistered(listener: Listener): () => void {
  const { listeners } = registry();
  listeners.add(listener);
  return () => listeners.delete(listener);
}
