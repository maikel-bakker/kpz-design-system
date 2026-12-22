import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KpziComboboxController, type KpziComboboxOption } from './combobox';

const OPTIONS: KpziComboboxOption[] = [
  { id: 'o-button', value: 'button', label: 'Button' },
  { id: 'o-badge', value: 'badge', label: 'Badge', disabled: true },
  { id: 'o-card', value: 'card', label: 'Card' },
];

function setup(config: Partial<ConstructorParameters<typeof KpziComboboxController>[0]> = {}) {
  const input = document.createElement('input');
  const listbox = document.createElement('div');
  listbox.id = 'listbox';
  const live = document.createElement('div');
  document.body.append(input, listbox, live);
  const controller = new KpziComboboxController({ input, listbox, live, ...config });
  /** Renders `options` as the host would, then hands them to the controller. */
  const supply = (options: KpziComboboxOption[]) => {
    listbox.replaceChildren(
      ...options.map((option) => {
        const element = document.createElement('div');
        element.id = option.id;
        element.setAttribute('role', 'option');
        element.textContent = option.label;
        return element;
      }),
    );
    controller.options = options;
  };
  const type = (value: string) => {
    input.focus();
    input.value = value;
  };
  const press = (key: string) => {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    input.dispatchEvent(event);
    return event.defaultPrevented;
  };
  const cleanup = () => {
    controller.dispose();
    input.remove();
    listbox.remove();
    live.remove();
  };
  return { input, listbox, live, controller, supply, type, press, cleanup };
}

describe('KpziComboboxController', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('sets the combobox role and relationships on the input', () => {
    const { input, cleanup } = setup();
    expect(input.getAttribute('role')).toBe('combobox');
    expect(input.getAttribute('aria-autocomplete')).toBe('list');
    expect(input.getAttribute('aria-controls')).toBe('listbox');
    expect(input.getAttribute('aria-expanded')).toBe('false');
    cleanup();
  });

  it('opens when results arrive while the user is typing, and closes on an empty result', () => {
    const { input, listbox, controller, supply, type, cleanup } = setup();
    type('b');
    supply(OPTIONS);
    expect(controller.open).toBe(true);
    expect(input.getAttribute('aria-expanded')).toBe('true');
    expect(listbox.hidden).toBe(false);
    supply([]);
    expect(controller.open).toBe(false);
    expect(listbox.hidden).toBe(true);
    cleanup();
  });

  it('can keep a host-rendered empty state open without exposing an option', () => {
    const { input, listbox, controller, supply, type, cleanup } = setup({
      allowEmptyOpen: true,
    });
    type('missing');
    supply([]);
    controller.setOpen(true);
    expect(controller.open).toBe(true);
    expect(input.getAttribute('aria-expanded')).toBe('true');
    expect(listbox.hidden).toBe(false);
    expect(controller.activeOption).toBeUndefined();
    cleanup();
  });

  it('lets a host keep a closed list closed while replacing options', () => {
    const { controller, supply, type, press, cleanup } = setup({
      openOnOptionsChange: false,
    });
    type('b');
    supply(OPTIONS);
    expect(controller.open).toBe(false);
    controller.setOpen(true);
    press('Escape');
    expect(controller.open).toBe(false);
    supply(OPTIONS.slice(0, 1));
    expect(controller.open).toBe(false);
    cleanup();
  });

  it('preserves host-owned attributes on a status option outside the option model', () => {
    const { listbox, controller, type, supply, cleanup } = setup({
      allowEmptyOpen: true,
    });
    type('missing');
    supply([]);
    const status = document.createElement('div');
    status.setAttribute('role', 'option');
    status.setAttribute('aria-disabled', 'true');
    listbox.append(status);
    controller.setOpen(true);
    expect(status.getAttribute('aria-disabled')).toBe('true');
    expect(status.getAttribute('aria-selected')).toBeNull();
    cleanup();
  });

  it('reports opening and closing once each', () => {
    const onOpenChange = vi.fn();
    const { supply, type, press, cleanup } = setup({ onOpenChange });
    type('b');
    supply(OPTIONS);
    supply(OPTIONS);
    press('Escape');
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
    cleanup();
  });

  it('does not open for results while the input is not focused', () => {
    const { controller, supply, cleanup } = setup();
    supply(OPTIONS);
    expect(controller.open).toBe(false);
    cleanup();
  });

  it('moves the active option with the arrows, skipping disabled options and wrapping', () => {
    const { input, controller, supply, type, press, cleanup } = setup();
    type('b');
    supply(OPTIONS);
    press('ArrowDown');
    expect(input.getAttribute('aria-activedescendant')).toBe('o-button');
    press('ArrowDown');
    expect(input.getAttribute('aria-activedescendant')).toBe('o-card');
    expect(document.getElementById('o-badge')?.getAttribute('aria-disabled')).toBe('true');
    press('ArrowDown');
    expect(controller.activeOption?.value).toBe('button');
    press('ArrowUp');
    expect(controller.activeOption?.value).toBe('card');
    expect(document.getElementById('o-card')?.getAttribute('aria-selected')).toBe('true');
    expect(document.activeElement).toBe(input);
    cleanup();
  });

  it('ArrowDown on a closed list with results opens it', () => {
    const { controller, supply, type, press, cleanup } = setup();
    type('b');
    supply(OPTIONS);
    press('Escape');
    expect(controller.open).toBe(false);
    press('ArrowDown');
    expect(controller.open).toBe(true);
    cleanup();
  });

  it('typing never commits; Enter commits the active option', () => {
    const onCommit = vi.fn();
    const onSubmit = vi.fn();
    const { input, controller, supply, type, press, cleanup } = setup({ onCommit, onSubmit });
    type('ca');
    supply(OPTIONS);
    expect(input.value).toBe('ca');
    press('ArrowDown');
    press('ArrowDown');
    expect(press('Enter')).toBe(true);
    expect(onCommit).toHaveBeenCalledWith(OPTIONS[2]);
    expect(onSubmit).not.toHaveBeenCalled();
    expect(controller.open).toBe(false);
    cleanup();
  });

  it('Enter with no active option submits the typed query', () => {
    const onCommit = vi.fn();
    const onSubmit = vi.fn();
    const { supply, type, press, cleanup } = setup({ onCommit, onSubmit });
    type('ca');
    supply(OPTIONS);
    press('Enter');
    expect(onSubmit).toHaveBeenCalledWith('ca');
    expect(onCommit).not.toHaveBeenCalled();
    cleanup();
  });

  it('Escape and Tab close without committing; Escape on a closed list calls onEscapeClosed', () => {
    const onCommit = vi.fn();
    const onEscapeClosed = vi.fn();
    const { controller, supply, type, press, cleanup } = setup({ onCommit, onEscapeClosed });
    type('b');
    supply(OPTIONS);
    press('ArrowDown');
    press('Escape');
    expect(controller.open).toBe(false);
    expect(onEscapeClosed).not.toHaveBeenCalled();
    press('Escape');
    expect(onEscapeClosed).toHaveBeenCalledTimes(1);
    press('ArrowDown');
    press('Tab');
    expect(controller.open).toBe(false);
    expect(onCommit).not.toHaveBeenCalled();
    cleanup();
  });

  it('calls onEscapeOpen after closing an open list', () => {
    const onEscapeOpen = vi.fn();
    const { controller, supply, type, press, cleanup } = setup({ onEscapeOpen });
    type('b');
    supply(OPTIONS);
    press('Escape');
    expect(controller.open).toBe(false);
    expect(onEscapeOpen).toHaveBeenCalledTimes(1);
    cleanup();
  });

  it('a disabled option cannot be chosen', () => {
    const onCommit = vi.fn();
    const { controller, supply, type, cleanup } = setup({ onCommit });
    type('b');
    supply(OPTIONS);
    expect(controller.choose(1)).toBeUndefined();
    expect(onCommit).not.toHaveBeenCalled();
    cleanup();
  });

  it('announces the settled count once after a quiet period, and never the same message twice', () => {
    const { live, supply, type, cleanup } = setup({
      countMessage: (count) => `${count} résultats`,
    });
    type('b');
    supply(OPTIONS);
    vi.advanceTimersByTime(100);
    type('bu');
    supply(OPTIONS.slice(0, 2));
    vi.advanceTimersByTime(299);
    expect(live.textContent).toBe('');
    vi.advanceTimersByTime(1);
    expect(live.textContent).toBe('2 résultats');
    live.textContent = '';
    type('but');
    supply([OPTIONS[0], OPTIONS[2]]);
    vi.advanceTimersByTime(300);
    expect(live.textContent).toBe('');
    cleanup();
  });

  it('announces an empty result, and clears the announcement when the list closes', () => {
    const { live, supply, type, press, cleanup } = setup();
    type('zz');
    supply([]);
    vi.advanceTimersByTime(300);
    expect(live.textContent).toBe('No suggestions');
    type('b');
    supply(OPTIONS);
    vi.advanceTimersByTime(300);
    expect(live.textContent).toBe('3 suggestions');
    press('Escape');
    expect(live.textContent).toBe('');
    cleanup();
  });

  it('does not open when the input is disabled', () => {
    const { input, controller, supply, type, cleanup } = setup();
    type('b');
    input.disabled = true;
    supply(OPTIONS);
    expect(controller.open).toBe(false);
    cleanup();
  });
});
