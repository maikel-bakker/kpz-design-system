import { afterEach, describe, expect, it, vi } from 'vitest';
import { type KpziScrollState, observeScroll } from './scroll';

type FakeEntry = { isIntersecting: boolean };

class FakeIntersectionObserver {
  static instances: FakeIntersectionObserver[] = [];
  readonly callback: (entries: FakeEntry[]) => void;
  readonly options: IntersectionObserverInit;
  readonly observed: Element[] = [];
  disconnected = false;

  constructor(callback: (entries: FakeEntry[]) => void, options: IntersectionObserverInit) {
    this.callback = callback;
    this.options = options;
    FakeIntersectionObserver.instances.push(this);
  }

  observe(element: Element): void {
    this.observed.push(element);
  }

  disconnect(): void {
    this.disconnected = true;
  }

  emit(...states: boolean[]): void {
    this.callback(states.map((isIntersecting) => ({ isIntersecting })));
  }
}

afterEach(() => {
  document.body.replaceChildren();
  FakeIntersectionObserver.instances = [];
  vi.unstubAllGlobals();
});

describe('observeScroll()', () => {
  it('reports top and threshold state from sentinels without reading layout', () => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    const target = document.createElement('div');
    target.id = 'scroll-content';
    document.body.append(target);
    const changes: Array<{ scrolled: boolean; collapsed: boolean }> = [];

    const dispose = observeScroll('scroll-content', {
      threshold: 48,
      onChange: (state) => changes.push(state),
    });

    expect(changes).toEqual([{ scrolled: false, collapsed: false }]);
    expect(target.querySelectorAll('[data-kpzi-scroll-sentinel]')).toHaveLength(1);
    expect(FakeIntersectionObserver.instances).toHaveLength(2);
    expect(FakeIntersectionObserver.instances[1].options.rootMargin).toBe('48px 0px 0px 0px');

    FakeIntersectionObserver.instances[0].emit(false);
    expect(changes.at(-1)).toEqual({ scrolled: true, collapsed: false });
    FakeIntersectionObserver.instances[1].emit(false);
    expect(changes.at(-1)).toEqual({ scrolled: true, collapsed: true });
    FakeIntersectionObserver.instances[0].emit(true);
    FakeIntersectionObserver.instances[1].emit(true);
    expect(changes.at(-1)).toEqual({ scrolled: false, collapsed: false });

    dispose();
  });

  it('follows the latest change when several arrive together', () => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    const target = document.createElement('div');
    document.body.append(target);
    const onChange = vi.fn();
    const dispose = observeScroll(target, { onChange });

    FakeIntersectionObserver.instances[0].emit(true, false);
    expect(onChange).toHaveBeenLastCalledWith({ scrolled: true, collapsed: false });
    FakeIntersectionObserver.instances[0].emit(false, true);
    expect(onChange).toHaveBeenLastCalledWith({ scrolled: false, collapsed: false });
    dispose();
  });

  it('places the sentinel in the body and observes the viewport when no target is supplied', () => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    const changes: Array<{ scrolled: boolean; collapsed: boolean }> = [];

    const dispose = observeScroll(undefined, { onChange: (state) => changes.push(state) });

    expect(FakeIntersectionObserver.instances[0].observed[0].parentElement).toBe(document.body);
    const viewportRoot = window.parent === window ? null : document;
    expect(FakeIntersectionObserver.instances[0].options.root).toBe(viewportRoot);
    expect(FakeIntersectionObserver.instances[1].options.root).toBe(viewportRoot);
    expect(changes[0]).toEqual({ scrolled: false, collapsed: false });
    dispose();
  });

  it.each(['viewport', 'element'] as const)(
    'reports actual %s scrolling above and below the collapse threshold',
    async (kind) => {
      const target = kind === 'element' ? document.createElement('div') : document.body;
      const content = document.createElement('div');
      content.style.blockSize = 'calc(100vh + 1000px)';
      target.append(content);
      if (kind === 'element') {
        target.style.cssText = 'block-size: 150px; overflow: auto;';
        document.body.append(target);
      }

      const scroller = kind === 'element' ? target : window;
      const onChange = vi.fn<(state: KpziScrollState) => void>();
      const scrollTo = async (top: number, state: KpziScrollState) => {
        scroller.scrollTo(0, top);
        await expect
          .poll(() => ('scrollY' in scroller ? scroller.scrollY : scroller.scrollTop))
          .toBe(top);
        await expect.poll(() => onChange.mock.lastCall?.[0], { timeout: 5000 }).toEqual(state);
      };
      const scrollBox = kind === 'element' ? target : document.scrollingElement;
      await expect
        .poll(() => (scrollBox ? scrollBox.scrollHeight - scrollBox.clientHeight : 0))
        .toBeGreaterThan(300);
      const dispose = observeScroll(kind === 'element' ? target : null, {
        threshold: 100,
        onChange,
      });
      try {
        expect(onChange).toHaveBeenLastCalledWith({ scrolled: false, collapsed: false });
        await scrollTo(50, { scrolled: true, collapsed: false });
        await scrollTo(300, { scrolled: true, collapsed: true });
        await scrollTo(0, { scrolled: false, collapsed: false });
      } finally {
        dispose();
        scroller.scrollTo(0, 0);
      }
    },
  );

  it('warns once for a missing id and observes it if it is added later', async () => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const dispose = observeScroll('late-content', { onChange: vi.fn() });

    expect(warn).toHaveBeenCalledTimes(1);
    const target = document.createElement('div');
    target.id = 'late-content';
    document.body.append(target);
    await new Promise<void>((resolve) => queueMicrotask(resolve));
    await new Promise((resolve) => requestAnimationFrame(resolve));

    expect(warn).toHaveBeenCalledTimes(1);
    expect(target.querySelectorAll('[data-kpzi-scroll-sentinel]')).toHaveLength(1);
    dispose();
  });

  it('resets state when a named target is removed and resumes when it returns', async () => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    const target = document.createElement('div');
    target.id = 'replaceable-content';
    document.body.append(target);
    const onChange = vi.fn();
    const dispose = observeScroll('replaceable-content', { onChange });

    FakeIntersectionObserver.instances[0].emit(false);
    target.remove();
    await new Promise<void>((resolve) => queueMicrotask(resolve));
    expect(onChange).toHaveBeenLastCalledWith({ scrolled: false, collapsed: false });
    expect(target.querySelectorAll('[data-kpzi-scroll-sentinel]')).toHaveLength(0);

    const replacement = document.createElement('div');
    replacement.id = 'replaceable-content';
    document.body.append(replacement);
    await new Promise<void>((resolve) => queueMicrotask(resolve));
    await new Promise((resolve) => requestAnimationFrame(resolve));
    expect(replacement.querySelectorAll('[data-kpzi-scroll-sentinel]')).toHaveLength(1);
    dispose();
  });

  it('disposes observers and sentinels, and ignores late observer callbacks', () => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    const target = document.createElement('div');
    document.body.append(target);
    const onChange = vi.fn();
    const dispose = observeScroll(target, { onChange });
    const observer = FakeIntersectionObserver.instances[0];
    const countBeforeDispose = onChange.mock.calls.length;

    dispose();
    dispose();
    observer.emit(false);

    expect(observer.disconnected).toBe(true);
    expect(target.querySelectorAll('[data-kpzi-scroll-sentinel]')).toHaveLength(0);
    expect(onChange).toHaveBeenCalledTimes(countBeforeDispose);
  });

  it('does not gate state changes on reduced motion', () => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: true, media: '(prefers-reduced-motion: reduce)' })),
    );
    const target = document.createElement('div');
    document.body.append(target);
    const onChange = vi.fn();
    const dispose = observeScroll(target, { onChange });

    FakeIntersectionObserver.instances[0].emit(false);

    expect(onChange).toHaveBeenLastCalledWith({ scrolled: true, collapsed: false });
    dispose();
  });
});
