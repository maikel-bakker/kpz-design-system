/** The state emitted by {@link observeScroll}. */
export interface KpziScrollState {
  /** Whether the scroll target has moved away from its top edge. */
  scrolled: boolean;
  /** Whether the scroll target has moved past the configured collapse threshold. */
  collapsed: boolean;
}

export interface KpziScrollOptions {
  /**
   * Tree scope in which a string target is resolved. Defaults to the document. An id is never
   * resolved across a shadow boundary.
   */
  root?: Document | ShadowRoot;
  /** Scroll distance, in CSS pixels, after which `collapsed` becomes true. Defaults to 0. */
  threshold?: number;
  /** Called whenever either scroll state changes. The initial state is emitted synchronously. */
  onChange: (state: KpziScrollState) => void;
}

export type KpziScrollDisposer = () => void;

const SENTINEL_STYLE = 'display:block;inline-size:1px;block-size:1px;pointer-events:none;';

const isElement = (value: unknown): value is HTMLElement => value instanceof HTMLElement;

const getTarget = (
  target: HTMLElement | string | undefined | null,
  root: Document | ShadowRoot,
): HTMLElement | undefined => {
  if (typeof target !== 'string') {
    if (target) return target;
    const scrollingElement = root instanceof Document ? root.scrollingElement : undefined;
    return isElement(scrollingElement) ? scrollingElement : undefined;
  }
  const found = root.getElementById(target);
  return isElement(found) ? found : undefined;
};

/**
 * Observes scroll state without a scroll event listener or layout reads.
 *
 * A pair of sentinels is inserted into the target and watched with `IntersectionObserver`: the
 * first reports `scrolled`, while the second observer expands its top edge by `threshold` pixels
 * and reports `collapsed`. The sentinels are removed by the returned disposer. String targets are
 * resolved in `root`, so an element in a shadow tree cannot accidentally observe an id outside it.
 *
 * The helper reports state only. It never animates, consults `prefers-reduced-motion`, or changes
 * layout; consumers use the state attributes with motion tokens, which resolve to zero duration
 * under reduced motion.
 */
export function observeScroll(
  target: HTMLElement | string | undefined | null,
  { root = document, threshold = 0, onChange }: KpziScrollOptions,
): KpziScrollDisposer {
  const resolvedThreshold = Number.isFinite(threshold) ? Math.max(0, threshold) : 0;
  const state: KpziScrollState = { scrolled: false, collapsed: false };
  const sentinels = [document.createElement('span'), document.createElement('span')];
  for (const sentinel of sentinels) {
    sentinel.setAttribute('aria-hidden', 'true');
    sentinel.setAttribute('data-kpzi-scroll-sentinel', '');
    sentinel.style.cssText = SENTINEL_STYLE;
  }

  let observedTarget: HTMLElement | undefined;
  let disposed = false;
  let warnedMissing = false;
  let observers: IntersectionObserver[] = [];

  const emit = (key: keyof KpziScrollState, value: boolean) => {
    if (disposed) return;
    if (state[key] === value) return;
    state[key] = value;
    onChange({ ...state });
  };

  const stopObserving = (notify = false) => {
    for (const observer of observers) observer.disconnect();
    observers = [];
    for (const sentinel of sentinels) sentinel.remove();
    observedTarget = undefined;
    const changed = state.scrolled || state.collapsed;
    state.scrolled = false;
    state.collapsed = false;
    if (notify && changed && !disposed) onChange({ ...state });
  };

  const observeTarget = (next: HTMLElement | undefined) => {
    if (next === observedTarget && (next !== undefined || warnedMissing)) return;
    stopObserving(true);
    if (!next) {
      if (typeof target === 'string' && !warnedMissing) {
        warnedMissing = true;
        console.warn(`[KPZI] Scroll target "${target}" was not found in its tree scope.`);
      }
      return;
    }

    observedTarget = next;
    next.prepend(...sentinels);
    const createObserver = (key: keyof KpziScrollState, margin: string) => {
      const observer = new IntersectionObserver(([entry]) => emit(key, !entry.isIntersecting), {
        root: next,
        threshold: 0,
        rootMargin: margin,
      });
      observer.observe(sentinels[key === 'scrolled' ? 0 : 1]);
      observers.push(observer);
    };
    createObserver('scrolled', '0px');
    createObserver('collapsed', `${resolvedThreshold}px 0px 0px 0px`);
  };

  onChange({ ...state });
  observeTarget(getTarget(target, root));

  const mutationObserver =
    typeof MutationObserver === 'undefined'
      ? undefined
      : new MutationObserver(() => observeTarget(getTarget(target, root)));
  if (typeof target === 'string' && mutationObserver) {
    mutationObserver.observe(root, { childList: true, subtree: true });
  }

  return () => {
    if (disposed) return;
    disposed = true;
    mutationObserver?.disconnect();
    stopObserving();
  };
}
