import { afterEach, describe, expect, it, vi } from 'vitest';
import { anchorPositioningHostStyles, anchorPositioningStyles } from './anchor';
import { OverlayTriggerController } from './overlay-trigger';

class TestOverlay extends HTMLElement {
  readonly slotElement: HTMLSlotElement;
  readonly wrapper: HTMLElement;
  readonly popup: HTMLElement;
  readonly changes: [HTMLElement | null, HTMLElement | null][] = [];
  readonly controller: OverlayTriggerController;

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(
      `${anchorPositioningStyles}\n${anchorPositioningHostStyles}\n.wrapper { display: inline-flex; }`,
    );
    root.adoptedStyleSheets = [sheet];
    this.wrapper = document.createElement('span');
    this.wrapper.className = 'wrapper';
    this.slotElement = document.createElement('slot');
    this.slotElement.name = 'trigger';
    this.wrapper.append(this.slotElement);
    this.popup = document.createElement('div');
    this.popup.popover = 'manual';
    root.append(this.wrapper, this.popup);
    this.controller = new OverlayTriggerController(this, {
      slot: this.slotElement,
      wrapper: this.wrapper,
      onChange: (trigger, previous) => this.changes.push([trigger, previous]),
    });
  }

  connectedCallback(): void {
    this.controller.connect();
  }

  disconnectedCallback(): void {
    this.controller.disconnect();
  }
}
customElements.define('kpzi-test-overlay', TestOverlay);

const overlay = (): TestOverlay => document.createElement('kpzi-test-overlay') as TestOverlay;
const button = (attrs: Record<string, string> = {}): HTMLButtonElement => {
  const element = document.createElement('button');
  for (const [name, value] of Object.entries(attrs)) element.setAttribute(name, value);
  return element;
};
const nextTask = () => new Promise((resolve) => setTimeout(resolve, 10));

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('OverlayTriggerController', () => {
  it('uses the element in slot="trigger" (wrap mode)', async () => {
    const host = overlay();
    const trigger = button({ slot: 'trigger' });
    host.append(trigger);
    document.body.append(host);
    await nextTask();

    expect(host.controller.trigger).toBe(trigger);
    expect(host.controller.mode).toBe('wrap');
  });

  it('follows the trigger when the slotted element changes', async () => {
    const host = overlay();
    const first = button({ slot: 'trigger' });
    host.append(first);
    document.body.append(host);
    await nextTask();

    const second = button({ slot: 'trigger' });
    first.replaceWith(second);
    await nextTask();

    expect(host.controller.trigger).toBe(second);
    expect(host.changes.at(-1)).toEqual([second, first]);
  });

  it('finds the trigger by id in the same tree scope (for mode)', async () => {
    const trigger = button({ id: 'save' });
    const host = overlay();
    host.setAttribute('for', 'save');
    document.body.append(trigger, host);
    await nextTask();

    expect(host.controller.trigger).toBe(trigger);
    expect(host.controller.mode).toBe('for');
  });

  it('looks the id up inside a shadow root when the overlay is in one', async () => {
    const outer = document.createElement('div');
    const root = outer.attachShadow({ mode: 'open' });
    const trigger = button({ id: 'inner' });
    const host = overlay();
    host.setAttribute('for', 'inner');
    root.append(trigger, host);
    document.body.append(outer);
    await nextTask();

    expect(host.controller.trigger).toBe(trigger);
  });

  it('prefers the slotted trigger over for', async () => {
    const outside = button({ id: 'outside' });
    const host = overlay();
    host.setAttribute('for', 'outside');
    const slotted = button({ slot: 'trigger' });
    host.append(slotted);
    document.body.append(outside, host);
    await nextTask();

    expect(host.controller.trigger).toBe(slotted);
    expect(host.controller.mode).toBe('wrap');
  });

  it('reports a mode change for the same trigger', async () => {
    const host = overlay();
    host.setAttribute('for', 'moving');
    const trigger = button({ id: 'moving' });
    document.body.append(trigger, host);
    await nextTask();
    expect(host.controller.mode).toBe('for');
    const before = host.changes.length;

    trigger.slot = 'trigger';
    host.append(trigger);
    await nextTask();

    expect(host.controller.mode).toBe('wrap');
    expect(host.changes.length).toBe(before + 1);
    expect(host.changes.at(-1)).toEqual([trigger, trigger]);
  });

  it('finds a for trigger rendered after the overlay', async () => {
    const host = overlay();
    host.setAttribute('for', 'late');
    document.body.append(host);
    document.body.append(button({ id: 'late' }));
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    await nextTask();

    expect(host.controller.trigger?.id).toBe('late');
    expect(warn).not.toHaveBeenCalled();
  });

  it('warns once when there is no trigger', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const host = overlay();
    document.body.append(host);
    await nextTask();
    host.controller.connect();
    await nextTask();

    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0]?.[0]).toContain('<kpzi-test-overlay> has no trigger');
  });

  it('warns when for names an element in another tree scope', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const outer = document.createElement('div');
    const root = outer.attachShadow({ mode: 'open' });
    const host = overlay();
    host.setAttribute('for', 'page-button');
    root.append(host);
    document.body.append(button({ id: 'page-button' }), outer);
    await nextTask();

    expect(host.controller.trigger).toBeNull();
    expect(warn.mock.calls[0]?.[0]).toContain('another tree scope');
  });

  it('releases the trigger when disconnected', async () => {
    const host = overlay();
    const trigger = button({ slot: 'trigger' });
    host.append(trigger);
    document.body.append(host);
    await nextTask();
    host.remove();

    expect(host.controller.trigger).toBeNull();
    expect(host.changes.at(-1)).toEqual([null, trigger]);
  });
});

// Without native support the helper is a no-op until the fallback positioner lands:
// https://github.com/maikel-bakker/kpz-design-system/issues/118
describe.skipIf(!CSS.supports('anchor-name: --kpzi-anchor-test'))(
  'OverlayTriggerController.anchor() geometry',
  () => {
    const fixed = (element: HTMLElement) => {
      element.style.cssText =
        'position: fixed; inset-block-start: 100px; inset-inline-start: 200px; inline-size: 100px; block-size: 30px; margin: 0; padding: 0; border: 0;';
    };

    it('places the shadow popup below a wrapped trigger', async () => {
      const host = overlay();
      fixed(host);
      const trigger = button({ slot: 'trigger' });
      trigger.style.cssText = 'inline-size: 100px; block-size: 30px; padding: 0; border: 0;';
      host.append(trigger);
      document.body.append(host);
      await nextTask();
      host.popup.style.cssText = 'inline-size: 60px; block-size: 20px; padding: 0; border: 0;';

      host.controller.anchor(host.popup, { offset: '4px' });
      host.popup.showPopover();

      const t = trigger.getBoundingClientRect();
      const p = host.popup.getBoundingClientRect();
      expect(p.top).toBeCloseTo(t.bottom + 4, 0);
      expect(p.left).toBeCloseTo(t.left, 0);
    });

    it('places the host itself below a for trigger', async () => {
      const trigger = button({ id: 'anchor-for' });
      fixed(trigger);
      const host = overlay();
      host.setAttribute('for', 'anchor-for');
      host.popover = 'manual';
      host.style.cssText = 'inline-size: 60px; block-size: 20px; padding: 0; border: 0;';
      document.body.append(trigger, host);
      await nextTask();

      host.controller.anchor(host.popup, { offset: '4px' });
      host.showPopover();

      const t = trigger.getBoundingClientRect();
      const h = host.getBoundingClientRect();
      expect(h.top).toBeCloseTo(t.bottom + 4, 0);
      expect(h.left).toBeCloseTo(t.left, 0);
    });
  },
);
