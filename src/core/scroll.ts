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
  target: HTMLElement | string,
  root: Document | ShadowRoot,
): HTMLElement | undefined => {
  if (typeof target !== 'string') return target;
  const found = root.getElementById(target);
  return isElement(found) ? found : undefined;
};

/**
 * Observes scroll state without a scroll event listener or layout reads.
 *
 * The observers share a sentinel at the start of the scrolling element, or in the owning
 * document's body for viewport scrolling. One reports `scrolled`; the other expands the top
 * edge by `threshold` pixels to report `collapsed`. The disposer removes the sentinel.
 * String targets are resolved by ID in `root` only. A tree-wide child-list observer detects
 * late or removed targets, and only looks up the ID while there is no attached target.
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
  const ownerDocument = root.ownerDocument ?? root;
  const view = ownerDocument.defaultView;
  // The implicit root is the top-level viewport. For an embedded document, its own viewport
  // needs to be the root so the threshold margin applies before the iframe clips the sentinel.
  const viewportRoot = view && view.parent !== view ? ownerDocument : null;
  const sentinel = ownerDocument.createElement('span');
  sentinel.setAttribute('aria-hidden', 'true');
  sentinel.setAttribute('data-kpzi-scroll-sentinel', '');
  sentinel.style.cssText = SENTINEL_STYLE;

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
    sentinel.remove();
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
    next.prepend(sentinel);
    const createObserver = (key: keyof KpziScrollState, margin: string) => {
      const observer = new IntersectionObserver(
        (entries) => {
          // On a busy page several changes arrive together, oldest first. Only the last is current.
          const latest = entries.at(-1);
          if (latest && observers.includes(observer)) emit(key, !latest.isIntersecting);
        },
        { root: target == null ? viewportRoot : next, threshold: 0, rootMargin: margin },
      );
      observer.observe(sentinel);
      observers.push(observer);
    };
    createObserver('scrolled', '0px');
    createObserver('collapsed', `${resolvedThreshold}px 0px 0px 0px`);
  };

  onChange({ ...state });
  observeTarget(target == null ? (ownerDocument.body ?? undefined) : getTarget(target, root));

  let mutationObserver: MutationObserver | undefined;
  if (typeof target === 'string' && typeof MutationObserver !== 'undefined') {
    mutationObserver = new MutationObserver(() => {
      if (observedTarget?.getRootNode() !== root) observeTarget(getTarget(target, root));
    });
    mutationObserver.observe(root, { childList: true, subtree: true });
  }

  return () => {
    if (disposed) return;
    disposed = true;
    mutationObserver?.disconnect();
    stopObserving();
  };
}
