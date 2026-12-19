/**
 * Prop definitions for KPZI elements.
 *
 * A component declares its public attribute/property API once, as a schema of these
 * definitions. `KpziElement` turns the schema into `observedAttributes` and reflecting
 * accessors, and the React helpers turn it into adapter props and JSX attribute types.
 *
 * Every prop reflects to an attribute whose name is the kebab-case form of its key
 * (`loadingLabel` -> `loading-label`). The attribute is the single source of state: getters
 * read and normalise it, setters write it.
 */

export type PropKind = 'boolean' | 'string' | 'number' | 'enum';

export interface PropDef<T> {
  readonly kind: PropKind;
  /** Value the getter returns when the attribute is absent (or invalid, for enums). */
  readonly default: T;
  /** Allowed values, for `enum` props. */
  readonly options?: readonly T[];
  /** Normalises the attribute value into the property value. */
  readonly fromAttribute: (value: string | null) => T;
  /** Serialises a property value. `null` removes the attribute. */
  readonly toAttribute: (value: T | null | undefined) => string | null;
}

// `any`, not `unknown`: a schema mixes defs of different value types, and `PropDef<T>` is
// invariant in T (T appears in both `fromAttribute` and `toAttribute`).
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type PropSchema = Readonly<Record<string, PropDef<any>>>;

/** Property values of a schema, as the element instance exposes them. */
export type PropValues<S extends PropSchema> = {
  -readonly [K in keyof S]: S[K] extends PropDef<infer T> ? T : never;
};

export type PropKey<S extends PropSchema> = Extract<keyof S, string>;

/** Boolean attribute: present means true. */
export const bool = (): PropDef<boolean> => ({
  kind: 'boolean',
  default: false,
  fromAttribute: (value) => value !== null,
  toAttribute: (value) => (value ? '' : null),
});

/**
 * String attribute. An absent or empty attribute reads as `fallback`, so an empty
 * `loading-label=""` still announces the default text.
 */
export const str = (fallback = ''): PropDef<string> => ({
  kind: 'string',
  default: fallback,
  fromAttribute: (value) => value || fallback,
  toAttribute: (value) => (value == null ? null : String(value)),
});

/** Number attribute with a typed fallback and finite-number normalisation. */
export function num(fallback: null): PropDef<number | null>;
export function num(fallback: number): PropDef<number>;
export function num(fallback: number | null): PropDef<number> | PropDef<number | null> {
  return {
    kind: 'number',
    default: fallback,
    fromAttribute: (value) => {
      if (value === null || value.trim() === '') return fallback;
      const number = Number(value);
      return Number.isFinite(number) ? number : fallback;
    },
    toAttribute: (value) => (value == null ? null : String(value)),
  };
}

/**
 * Number attribute. An absent, empty or invalid attribute reads as `fallback`; null and undefined
 * remove the attribute. This keeps numeric component APIs typed while retaining HTML attributes.
 */
export function num(fallback: null): PropDef<number | null>;
export function num(fallback: number): PropDef<number>;
export function num(fallback: number | null): PropDef<number> | PropDef<number | null> {
  return {
    kind: 'number',
    default: fallback,
    fromAttribute: (value) => {
      if (value === null || value.trim() === '') return fallback;
      const number = Number(value);
      return Number.isFinite(number) ? number : fallback;
    },
    toAttribute: (value) => (value == null ? null : String(value)),
  };
}

/**
 * Enumerated string attribute. Values outside `options` read as `fallback`, so invalid
 * markup degrades to the documented default instead of an unstyled state.
 */
export const oneOf = <const T extends string>(options: readonly T[], fallback: T): PropDef<T> => ({
  kind: 'enum',
  default: fallback,
  options,
  fromAttribute: (value) =>
    value !== null && (options as readonly string[]).includes(value) ? (value as T) : fallback,
  toAttribute: (value) => (value == null ? null : String(value)),
});

/** `loadingLabel` -> `loading-label`. */
export const toAttributeName = (key: string): string =>
  key.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`);

/** Type-level `toAttributeName`. */
export type AttributeName<K extends string> = K extends `${infer Head}${infer Tail}`
  ? `${Head extends Lowercase<Head> ? Head : `-${Lowercase<Head>}`}${AttributeName<Tail>}`
  : K;
