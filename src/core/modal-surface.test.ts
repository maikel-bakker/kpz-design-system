import { afterEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { KpziModalSurfaceController, type KpziModalSurfaceOptions } from './modal-surface';

const created: { dialog: HTMLDialogElement; surface: KpziModalSurfaceController }[] = [];

function surface(options: KpziModalSurfaceOptions = {}, content = '<button>Inside</button>') {
  const dialog = document.createElement('dialog');
  dialog.innerHTML = content;
  dialog.style.cssText = 'inline-size: 200px; block-size: 100px; padding: 0; border: 0;';
  document.body.append(dialog);
  const controller = new KpziModalSurfaceController(dialog, options);
  created.push({ dialog, surface: controller });
  return { dialog, surface: controller };
}

afterEach(() => {
  for (const { dialog, surface: controller } of created.splice(0)) {
    controller.dispose();
    dialog.remove();
  }
  document.documentElement.style.overflow = '';
  document.body.replaceChildren();
});

describe('KpziModalSurfaceController', () => {
  it('opens modally, locks page scroll and calls focusInitial', () => {
    const focusInitial = vi.fn();
    const { dialog, surface: s } = surface({ focusInitial });
    s.sync(true);
    expect(dialog.open).toBe(true);
    expect(dialog.matches(':modal')).toBe(true);
    expect(document.documentElement.style.overflow).toBe('hidden');
    expect(focusInitial).toHaveBeenCalledOnce();
  });

  it('restores the page overflow the app had once the last surface closes', () => {
    document.documentElement.style.overflow = 'clip';
    const first = surface();
    const second = surface();
    first.surface.showModal();
    second.surface.showModal();
    second.surface.close();
    expect(document.documentElement.style.overflow).toBe('hidden');
    first.surface.close();
    expect(document.documentElement.style.overflow).toBe('clip');
  });

  it('Escape closes only the top surface of a stack', async () => {
    const first = surface();
    const second = surface();
    first.surface.showModal();
    second.surface.showModal();
    await userEvent.keyboard('{Escape}');
    expect(second.dialog.open).toBe(false);
    expect(first.dialog.open).toBe(true);
    await userEvent.keyboard('{Escape}');
    expect(first.dialog.open).toBe(false);
  });

  it('a cancelled cancel event keeps the surface open', async () => {
    const onCancel = vi.fn((event: Event) => event.preventDefault());
    const { dialog, surface: s } = surface({ onCancel });
    s.showModal();
    await userEvent.keyboard('{Escape}');
    expect(onCancel).toHaveBeenCalled();
    expect(dialog.open).toBe(true);
    expect(s.requestClose()).toBe(false);
    expect(dialog.open).toBe(true);
  });

  it('leaves Escape to a search field that still has text', async () => {
    const { dialog, surface: s } = surface({}, '<input type="search" aria-label="Find">');
    s.showModal();
    const input = dialog.querySelector('input')!;
    input.focus();
    await userEvent.type(input, 'abc');
    await userEvent.keyboard('{Escape}');
    expect(dialog.open).toBe(true);
  });

  it('leaves Escape to an open popover inside the surface', async () => {
    const { dialog, surface: s } = surface(
      {},
      '<button>Inside</button><div popover="auto">Menu</div>',
    );
    s.showModal();
    dialog.querySelector<HTMLElement>('[popover]')!.showPopover();
    await userEvent.keyboard('{Escape}');
    expect(dialog.open).toBe(true);
  });

  it('closes on a press and release outside the box, when light dismiss allows it', async () => {
    let allow = false;
    const { dialog, surface: s } = surface({ lightDismiss: () => allow });
    s.showModal();
    const box = dialog.getBoundingClientRect();
    const outside = { x: box.left - 20, y: box.top - 20 };
    await userEvent.pointer([
      { keys: '[MouseLeft>]', target: dialog, coords: outside },
      { keys: '[/MouseLeft]', target: dialog, coords: outside },
    ]);
    expect(dialog.open).toBe(true);
    allow = true;
    await userEvent.pointer([
      { keys: '[MouseLeft>]', target: dialog, coords: outside },
      { keys: '[/MouseLeft]', target: dialog, coords: outside },
    ]);
    expect(dialog.open).toBe(false);
  });

  it('does not close when the press started inside the box', async () => {
    const { dialog, surface: s } = surface({ lightDismiss: () => true });
    s.showModal();
    await userEvent.click(dialog.querySelector('button')!);
    expect(dialog.open).toBe(true);
  });

  it('calls onClose and unlocks scroll when the dialog closes', async () => {
    const onClose = vi.fn();
    const { dialog, surface: s } = surface({ onClose });
    s.showModal();
    const closed = new Promise((resolve) =>
      dialog.addEventListener('close', resolve, { once: true }),
    );
    dialog.close();
    await closed;
    expect(onClose).toHaveBeenCalledOnce();
    expect(document.documentElement.style.overflow).toBe('');
  });

  it('dispose closes an open surface and stops listening', async () => {
    const onCancel = vi.fn();
    const { dialog, surface: s } = surface({ onCancel });
    s.showModal();
    s.dispose();
    expect(dialog.open).toBe(false);
    expect(document.documentElement.style.overflow).toBe('');
    dialog.showModal();
    await userEvent.keyboard('{Escape}');
    expect(onCancel).not.toHaveBeenCalled();
    dialog.close();
  });
});
