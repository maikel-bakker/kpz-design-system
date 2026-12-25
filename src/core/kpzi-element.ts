import { toAttributeName } from './props';
import type { PropKey, PropSchema, PropValues } from './props';

/**
 * Dependency-free base for KPZI custom elements.
 *
 * ```ts
 * export class KpziThing extends KpziElement({ props: thingProps, styles: thingStyles }) {
 *   constructor() {
 *     super();
 *     // build the shadow DOM in this.renderRoot, then:
 *     this.updateAll();
 *   }
 *   protected update(changed: ReadonlySet<keyof typeof thingProps>) {
 *     // write the current prop values into the shadow DOM
 *   }
 * }
 * ```
 *
 * The base owns the repetitive parts: the shadow root, shared constructable stylesheets per
 * component (with a `<style>` fallback), `observedAttributes`, and a reflecting accessor for every
 * prop in the schema. Rendering stays explicit DOM code in the component: there is no template
 * engine, no innerHTML re-render and no virtual DOM.
 *
 * Do not declare class fields with the same names as schema props in a subclass: with
 * `useDefineForClassFields` they would shadow the generated accessors.
 */

export interface KpziElementOptions<S extends PropSchema> {
  /** Public attribute/property API. */
  props: S;
  /**
   * Shadow styles, adopted in order. Each is parsed once per component and shared by every
   * instance. Pass the component's HTML/CSS layer first, then its host-only rules.
   */
  styles?: string | readonly string[];
  /** Default `{ mode: 'open' }`. */
  shadow?: ShadowRootInit;
}

interface KpziElementConfig {
  props: PropSchema;
  attributeToKey: ReadonlyMap<string, string>;
  styles: readonly string[];
  shadow: ShadowRootInit;
  sheets: CSSStyleSheet[] | null | undefined;
}

const CONFIG = Symbol('kpzi.config');

type ConfiguredConstructor = { [CONFIG]: KpziElementConfig };

const supportsConstructableSheets = (): boolean =>
  typeof CSSStyleSheet !== 'undefined' && 'replaceSync' in CSSStyleSheet.prototype;

const adoptStyles = (root: ShadowRoot, config: KpziElementConfig): void => {
  if (config.styles.length === 0) return;
  if (config.sheets === undefined) {
    config.sheets = supportsConstructableSheets()
      ? config.styles.map((css) => {
          const sheet = new CSSStyleSheet();
          sheet.replaceSync(css);
          return sheet;
        })
      : null;
  }
  if (config.sheets) {
    root.adoptedStyleSheets = config.sheets;
  } else {
    for (const css of config.styles) {
      const style = document.createElement('style');
      style.textContent = css;
      root.append(style);
    }
  }
};

// Server imports can evaluate component classes. Registration and construction use the browser.
export abstract class KpziElementBase<S extends PropSchema> extends (globalThis.HTMLElement ??
  (class {} as typeof HTMLElement)) {
  /** The element's shadow root. */
  protected readonly renderRoot: ShadowRoot;

  constructor() {
    super();
    const config = (new.target as unknown as ConfiguredConstructor)[CONFIG];
    this.renderRoot = this.attachShadow(config.shadow);
    adoptStyles(this.renderRoot, config);
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    const key = (this.constructor as unknown as ConfiguredConstructor)[CONFIG].attributeToKey.get(
      name,
    );
    if (key !== undefined) this.update(new Set([key as PropKey<S>]));
  }

  /**
   * Called after a prop's attribute changes, with the keys that changed. Override it to write
   * the current values into the shadow DOM. Read values through the accessors (`this.variant`),
   * which return normalised values.
   */
  protected update(_changed: ReadonlySet<PropKey<S>>): void {}

  /** Runs `update` for every prop. Call it at the end of the subclass constructor. */
  protected updateAll(): void {
    const { props } = (this.constructor as unknown as ConfiguredConstructor)[CONFIG];
    this.update(new Set(Object.keys(props) as PropKey<S>[]));
  }
}

export interface KpziElementClass<S extends PropSchema> {
  new (): KpziElementBase<S> & PropValues<S>;
  readonly prototype: KpziElementBase<S> & PropValues<S>;
  /** The schema, for adapters, docs and stories. */
  readonly props: S;
  readonly observedAttributes: string[];
}

/** Creates the base class for one component from its prop schema. */
export function KpziElement<S extends PropSchema>(
  options: KpziElementOptions<S>,
): KpziElementClass<S> {
  const { props, shadow = { mode: 'open' } } = options;
  const styles =
    options.styles === undefined
      ? []
      : typeof options.styles === 'string'
        ? [options.styles]
        : [...options.styles];
  const attributeToKey = new Map(Object.keys(props).map((key) => [toAttributeName(key), key]));
  const observedAttributes = [...attributeToKey.keys()];

  abstract class Configured extends KpziElementBase<S> {
    static readonly props = props;
    static readonly [CONFIG]: KpziElementConfig = {
      props,
      attributeToKey,
      styles,
      shadow,
      sheets: undefined,
    };
    static get observedAttributes(): string[] {
      return observedAttributes;
    }
  }

  for (const [attribute, key] of attributeToKey) {
    const def = props[key];
    Object.defineProperty(Configured.prototype, key, {
      configurable: true,
      enumerable: true,
      get(this: HTMLElement) {
        return def.fromAttribute(this.getAttribute(attribute)) as unknown;
      },
      set(this: HTMLElement, value: unknown) {
        const serialised = def.toAttribute(value);
        if (serialised === null) this.removeAttribute(attribute);
        else this.setAttribute(attribute, serialised);
      },
    });
  }

  return Configured as unknown as KpziElementClass<S>;
}

/** Registers a custom element once. Safe when a module is evaluated twice (HMR, duplicate bundles). */
export function defineElement(tag: string, constructor: CustomElementConstructor): void {
  if (typeof customElements !== 'undefined' && !customElements.get(tag)) {
    customElements.define(tag, constructor);
  }
}
