import { afterEach, describe, expect, it, vi } from 'vitest';
import { RovingFocusController } from './roving-focus';
import type { RovingFocusOptions } from './roving-focus';

afterEach(() => {
  document.body.replaceChildren();
});

function setup(overrides: Partial<RovingFocusOptions<HTMLButtonElement>> = {}) {
  const host = document.createElement('div');
  const buttons = Array.from({ length: 3 }, () => document.createElement('button'));
  host.append(...buttons);
  document.body.append(host);
  const onMove = vi.fn();
  const controller = new RovingFocusController({
    items: () => [...host.querySelectorAll('button')],
    orientation: 'horizontal',
    onMove,
    ...overrides,
  });
  let current = buttons[0];
  host.addEventListener('keydown', (event) => controller.handle(event, current));
  const press = (key: string, options: KeyboardEventInit = {}) => {
    const event = new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
      ...options,
    });
    current.dispatchEvent(event);
    return event.defaultPrevented;
  };
  return {
    host,
    buttons,
    controller,
    onMove,
    press,
    setCurrent: (item: HTMLButtonElement) => {
      current = item;
    },
  };
}

describe('RovingFocusController', () => {
  it('moves, wraps, respects direction, and reports original indices', () => {
    const { host, buttons, onMove, press, setCurrent } = setup();
    expect(press('ArrowRight')).toBe(true);
    expect(onMove).toHaveBeenLastCalledWith(buttons[1], 1, expect.any(KeyboardEvent));
    setCurrent(buttons[2]);
    press('ArrowRight');
    expect(onMove).toHaveBeenLastCalledWith(buttons[0], 0, expect.any(KeyboardEvent));
    host.dir = 'rtl';
    press('ArrowRight');
    expect(onMove).toHaveBeenLastCalledWith(buttons[1], 1, expect.any(KeyboardEvent));
  });

  it('honours orientation, Home/End, and disabled wrapping', () => {
    const { buttons, onMove, press, setCurrent } = setup({ orientation: 'vertical', wrap: false });
    expect(press('ArrowRight')).toBe(false);
    press('End');
    expect(onMove).toHaveBeenLastCalledWith(buttons[2], 2, expect.any(KeyboardEvent));
    setCurrent(buttons[2]);
    onMove.mockClear();
    press('ArrowDown');
    expect(onMove).not.toHaveBeenCalled();
    press('Home');
    expect(onMove).toHaveBeenLastCalledWith(buttons[0], 0, expect.any(KeyboardEvent));
  });

  it('skips hidden and widget-disabled items and retries an unfocusable target', () => {
    const onMove = vi
      .fn<(item: HTMLButtonElement, index: number, event: KeyboardEvent) => boolean | void>()
      .mockReturnValueOnce(false);
    const { host, buttons, press } = setup({
      orientation: 'both',
      skip: (item) => item.disabled,
      onMove,
    });
    buttons[1].disabled = true;
    const fourth = document.createElement('button');
    host.append(fourth);
    press('ArrowDown');
    expect(onMove.mock.calls.map(([item]) => item)).toEqual([buttons[2], fourth]);
    onMove.mockClear();
    buttons[2].hidden = true;
    press('ArrowDown');
    expect(onMove).toHaveBeenCalledOnce();
    expect(onMove.mock.calls[0][0]).toBe(fourth);
  });

  it('uses the current item collection and updates tab stops', () => {
    const { host, buttons, controller, onMove, press } = setup();
    buttons[1].remove();
    const added = document.createElement('button');
    host.append(added);
    controller.setTabStop(added);
    expect([buttons[0].tabIndex, buttons[2].tabIndex, added.tabIndex]).toEqual([-1, -1, 0]);
    press('ArrowRight');
    expect(onMove).toHaveBeenCalledWith(buttons[2], 1, expect.any(KeyboardEvent));
  });

  it('skips disabled items by default and can keep them focusable', () => {
    const first = setup();
    first.buttons[1].disabled = true;
    first.press('ArrowRight');
    expect(first.onMove).toHaveBeenLastCalledWith(first.buttons[2], 2, expect.any(KeyboardEvent));
    const second = setup({ skipDisabled: false });
    second.buttons[1].disabled = true;
    second.press('ArrowRight');
    expect(second.onMove).toHaveBeenLastCalledWith(second.buttons[1], 1, expect.any(KeyboardEvent));
  });

  it('ignores modifiers, disabled Home/End, and keys from editable descendants', () => {
    const { buttons, onMove, press } = setup({ homeEnd: false });
    expect(press('Home')).toBe(false);
    expect(press('ArrowRight', { ctrlKey: true })).toBe(false);
    const input = document.createElement('input');
    buttons[0].append(input);
    const event = new KeyboardEvent('keydown', {
      key: 'ArrowRight',
      bubbles: true,
      cancelable: true,
    });
    input.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
    expect(onMove).not.toHaveBeenCalled();
  });
});
