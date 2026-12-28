import { createElement, forwardRef } from 'react';
import type { DetailedHTMLProps, HTMLAttributes, ReactNode } from 'react';
import { toAttributeName } from './props';
import type { AttributeName, PropKey, PropSchema, PropValues } from './props';

/**
 * React helpers derived from a KPZI prop schema. They live outside the core entry so that the
 * Web Components never depend on React.
 */

/** The form ID attribute is available only on form-associated elements. */
type FormAttribute<El> = El extends { readonly form: HTMLFormElement | null }
  ? { form?: string }
  : object;

/** Adapter props: camelCase schema props plus the standard HTML attributes and events. */
export type KpziReactProps<El extends HTMLElement, S extends PropSchema> = Partial<PropValues<S>> &
  Omit<HTMLAttributes<El>, keyof S | 'children'> &
  FormAttribute<El> & {
    children?: ReactNode;
  };

/** Attribute-level JSX typing for using the tag directly in TSX: kebab-case attribute names. */
export type KpziJsxAttributes<El extends HTMLElement, S extends PropSchema> = Omit<
  DetailedHTMLProps<HTMLAttributes<El>, El>,
  AttributeName<PropKey<S>>
> & {
  [K in PropKey<S> as AttributeName<K>]?: PropValues<S>[K];
} & FormAttribute<El>;

/**
 * Creates a thin React adapter for a KPZI element. All behaviour stays in the Web Component:
 * the adapter maps camelCase schema props to their attributes and forwards `ref` to the host.
 *
 * Falsy prop values remove the attribute (`disabled={false}`, `label=""`), so the element falls
 * back to its documented default. The number 0 is a value and stays (`value={0}`). `Omitted`
 * removes props from the adapter's type, for example `'aria-label'` on an element that takes its
 * accessible name from a schema prop.
 */
export function createReactAdapter<
  El extends HTMLElement,
  S extends PropSchema,
  Omitted extends string = never,
>(tag: string, props: S, displayName: string) {
  const keys = Object.keys(props);
  const Adapter = forwardRef<El, Omit<KpziReactProps<El, S>, Omitted>>(
    function KpziAdapter(adapterProps, ref) {
      const hostProps: Record<string, unknown> = { ...adapterProps, ref };
      for (const key of keys) {
        if (!(key in hostProps)) continue;
        const value = hostProps[key];
        delete hostProps[key];
        hostProps[toAttributeName(key)] = value === 0 ? value : value || undefined;
      }
      return createElement(tag, hostProps);
    },
  );
  Adapter.displayName = displayName;
  return Adapter;
}
