import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { inDirection, inTheme } from '../../testing';
import './index';
import type {} from './jsx';
import type { KpziSheet } from './kpzi-sheet';
import { KpziSheetObject } from './kpzi-sheet.object';

/**
 * waitFor for a sheet that slides or snaps, which needs rendered frames: a browser can take longer
 * than the 1 s default to start a transition when several test pages render at once.
 */
const rendered = (check: () => void | Promise<void>) => waitFor(check, { timeout: 5000 });

/**
 * Interaction tests for `<kpzi-sheet>`. Each behaviour is exported once per theme (`inTheme`); the side
 * sheet's placement also runs right-to-left. All interaction goes through `KpziSheetObject` and real
 * user input. Run them with `npm run test-storybook`.
 */
const meta: Meta = {
  title: 'Components/Sheet/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true }, layout: 'fullscreen' },
};
export default meta;
type Story = StoryObj;

const sheetById = (id: string) => document.getElementById(id) as KpziSheet | null;

/** A page with an opener button and a sheet it shows. */
const Page = ({
  id,
  side = 'block-end',
  standard = false,
  detents = false,
  onCloseRequest,
  onDetentChange,
}: {
  id: string;
  side?: 'block-end' | 'inline-end';
  standard?: boolean;
  detents?: boolean;
  onCloseRequest?: (event: Event) => void;
  onDetentChange?: () => void;
}) => (
  <div style={{ display: 'flex', minBlockSize: 420, padding: 'var(--kpzi-space-6)' }}>
    <div style={{ flex: 1 }}>
      <button type="button" className="kpzi-button" onClick={() => sheetById(id)?.show()}>
        Open sheet
      </button>
    </div>
    <kpzi-sheet
      id={id}
      side={side}
      standard={standard || undefined}
      detents={detents || undefined}
      headline="Share"
      ref={(el: KpziSheet | null) => {
        if (el && onCloseRequest) el.addEventListener('close-request', onCloseRequest);
        if (el && onDetentChange) el.addEventListener('detent-change', onDetentChange);
      }}
    >
      <button type="button" className="kpzi-button">
        Copy link
      </button>
      <button type="button" className="kpzi-button" onClick={() => sheetById(id)?.hide()}>
        Close
      </button>
      {detents && <p style={{ blockSize: 1200 }}>A long list.</p>}
    </kpzi-sheet>
  </div>
);

// ---- Modal: open, focus, Escape, focus return ----

const modal: Story = {
  render: () => <Page id="sheet-modal" />,
  play: async ({ canvasElement, userEvent, step }) => {
    const sheet = KpziSheetObject.get(canvasElement, /Copy link/, { user: userEvent });
    const opener = canvasElement.querySelector<HTMLButtonElement>('button')!;
    await step('Named by its headline, closed at first', async () => {
      await expect(sheet.accessibleName).toBe('Share');
      await expect(sheet.isShowing).toBe(false);
    });
    await step('The opener shows it modally and focus moves in', async () => {
      await userEvent.click(opener);
      await expect(sheet.isOpen).toBe(true);
      await expect(sheet.isModal).toBe(true);
      await expect(sheet.focusedElement?.textContent).toBe('Copy link');
    });
    await step('Escape closes it and focus returns to the opener', async () => {
      await sheet.pressEscape();
      await rendered(() => expect(sheet.isOpen).toBe(false));
      await expect(sheet.focusedElement).toBe(opener);
      // It fades out with the motion tokens, then leaves the layout.
      await rendered(() => expect(sheet.isShowing).toBe(false));
    });
  },
};

export const ModalLight = inTheme('light', modal);
export const ModalDark = inTheme('dark', modal);

// ---- Modal: the scrim and close-request ----

const scrim: Story = {
  render: () => <Page id="sheet-scrim" />,
  play: async ({ canvasElement, userEvent }) => {
    const sheet = KpziSheetObject.get(canvasElement, /Copy link/, { user: userEvent });
    await userEvent.click(canvasElement.querySelector('button')!);
    await expect(sheet.isModal).toBe(true);
    await sheet.clickScrim();
    await rendered(() => expect(sheet.isOpen).toBe(false));
  },
};

export const ScrimClickClosesLight = inTheme('light', scrim);
export const ScrimClickClosesDark = inTheme('dark', scrim);

const closeRequest: Story = {
  render: () => <Page id="sheet-request" onCloseRequest={(event) => event.preventDefault()} />,
  play: async ({ canvasElement, userEvent, step }) => {
    const sheet = KpziSheetObject.get(canvasElement, /Copy link/, { user: userEvent });
    await userEvent.click(canvasElement.querySelector('button')!);
    await step('A cancelled close-request keeps it open on Escape and on the scrim', async () => {
      await sheet.pressEscape();
      await expect(sheet.isOpen).toBe(true);
      await sheet.clickScrim();
      await expect(sheet.isOpen).toBe(true);
    });
    await step('Its own Close button still closes it', async () => {
      await userEvent.click(
        [...canvasElement.querySelectorAll('button')].find((b) => b.textContent === 'Close')!,
      );
      await rendered(() => expect(sheet.isOpen).toBe(false));
    });
  },
};

export const CloseRequestLight = inTheme('light', closeRequest);
export const CloseRequestDark = inTheme('dark', closeRequest);

// ---- The handle: press or drag to dismiss (modal bottom sheet) ----

/** Longer than the time after which a pointer held still no longer counts as a flick. */
const holdStill = () => new Promise((resolve) => setTimeout(resolve, 120));

/**
 * Flicks until it worked: how fast a flick is depends on the machine, and a busy one can take so long
 * between the events that it counts as a slow drag, which springs back.
 */
const flick = async (sheet: KpziSheetObject, distance: number, worked: () => boolean) => {
  for (let attempt = 0; attempt < 5 && !worked(); attempt++) await sheet.flick(distance);
  await expect(worked()).toBe(true);
};

const handle: Story = {
  render: () => <Page id="sheet-handle" />,
  play: async ({ canvasElement, userEvent, step }) => {
    const sheet = KpziSheetObject.get(canvasElement, /Copy link/, { user: userEvent });
    const opener = canvasElement.querySelector<HTMLButtonElement>('button')!;
    await step('It is a named button with a large enough target', async () => {
      await userEvent.click(opener);
      await expect(sheet.hasHandleButton).toBe(true);
      await expect(sheet.handleName).toBe('Close');
      await expect(sheet.handleSize.width).toBeGreaterThanOrEqual(24);
      await expect(sheet.handleSize.height).toBeGreaterThanOrEqual(24);
      await expect(sheet.focusedElement?.textContent).toBe('Copy link');
    });
    await step('Enter on it closes the sheet and focus returns to the opener', async () => {
      await sheet.pressHandleKey('{Enter}');
      await rendered(() => expect(sheet.isOpen).toBe(false));
      await expect(sheet.focusedElement).toBe(opener);
    });
    await step('So does a click', async () => {
      await userEvent.click(opener);
      await sheet.clickHandle();
      await rendered(() => expect(sheet.isOpen).toBe(false));
      await expect(sheet.focusedElement).toBe(opener);
    });
  },
};

export const HandleLight = inTheme('light', handle);
export const HandleDark = inTheme('dark', handle);

const drag: Story = {
  render: () => <Page id="sheet-drag" />,
  play: async ({ canvasElement, userEvent, step }) => {
    const sheet = KpziSheetObject.get(canvasElement, /Copy link/, { user: userEvent });
    const opener = canvasElement.querySelector<HTMLButtonElement>('button')!;
    const open = async () => {
      await userEvent.click(opener);
      await rendered(() => expect(sheet.isSettled).toBe(true));
    };
    await step('A short drag moves the sheet, then it springs back', async () => {
      await open();
      const top = sheet.placement.top;
      await sheet.startDrag(40);
      await expect(sheet.placement.top - top).toBeCloseTo(40, 0);
      await holdStill();
      await sheet.endDrag();
      await expect(sheet.isOpen).toBe(true);
      await rendered(() => expect(sheet.isSettled).toBe(true));
    });
    await step('It cannot be dragged up', async () => {
      await sheet.startDrag(-40);
      await expect(sheet.isSettled).toBe(true);
      await holdStill();
      await sheet.endDrag();
      await expect(sheet.isOpen).toBe(true);
    });
    await step('Past half its height it closes, and focus returns to the opener', async () => {
      await sheet.startDrag(sheet.placement.height * 0.6);
      await holdStill();
      await expect(sheet.isOpen).toBe(true);
      await sheet.endDrag();
      await rendered(() => expect(sheet.isOpen).toBe(false));
      await expect(sheet.focusedElement).toBe(opener);
      await rendered(() => expect(sheet.isShowing).toBe(false));
    });
    await step('A quick flick closes it sooner', async () => {
      await open();
      await flick(sheet, sheet.placement.height * 0.4, () => !sheet.isOpen);
      await rendered(() => expect(sheet.isShowing).toBe(false));
    });
    await step('By touch, the headline drags it too', async () => {
      await open();
      await sheet.startDrag(sheet.placement.height * 0.6, 'headline');
      await holdStill();
      await sheet.endDrag('headline');
      await rendered(() => expect(sheet.isOpen).toBe(false));
    });
  },
};

export const DragLight = inTheme('light', drag);
export const DragDark = inTheme('dark', drag);

const dragCancelled: Story = {
  render: () => <Page id="sheet-drag-cancelled" onCloseRequest={(e) => e.preventDefault()} />,
  play: async ({ canvasElement, userEvent }) => {
    const sheet = KpziSheetObject.get(canvasElement, /Copy link/, { user: userEvent });
    await userEvent.click(canvasElement.querySelector('button')!);
    await rendered(() => expect(sheet.isSettled).toBe(true));
    await sheet.startDrag(sheet.placement.height * 0.6);
    await sheet.endDrag();
    await expect(sheet.isOpen).toBe(true);
    // It springs back to where it was.
    await rendered(() => expect(sheet.isSettled).toBe(true));
    await sheet.clickHandle();
    await expect(sheet.isOpen).toBe(true);
  },
};

export const DragCancelledLight = inTheme('light', dragCancelled);
export const DragCancelledDark = inTheme('dark', dragCancelled);

// ---- Detents: half and full height ----

const onDetentChange = fn();

const detents: Story = {
  render: () => <Page id="sheet-detents" detents onDetentChange={onDetentChange} />,
  play: async ({ canvasElement, userEvent, step }) => {
    onDetentChange.mockClear();
    const sheet = KpziSheetObject.get(canvasElement, /Copy link/, { user: userEvent });
    const opener = canvasElement.querySelector<HTMLButtonElement>('button')!;
    const restsAt = async (share: number, detent: 'half' | 'full') => {
      await rendered(() => expect(sheet.coverage).toBeCloseTo(share, 2));
      await expect(sheet.host.detent).toBe(detent);
      await expect(sheet.isHandlePressed).toBe(detent === 'full');
      // All of the content can be scrolled into view: it ends above the viewport's edge.
      await rendered(() =>
        expect(sheet.contentBottom).toBeLessThanOrEqual(document.documentElement.clientHeight),
      );
    };
    const view = document.documentElement.clientHeight;

    await step('It opens at half height, and the handle is a toggle button', async () => {
      await userEvent.click(opener);
      await restsAt(0.5, 'half');
      await expect(sheet.handleName).toBe('Full height');
      // Long content does not squeeze the target.
      await expect(sheet.handleSize.height).toBeGreaterThanOrEqual(24);
    });
    await step('Enter on the handle switches between the two and keeps focus', async () => {
      await sheet.pressHandleKey('{Enter}');
      await expect(sheet.focusedElement).toBe(sheet.handle);
      await restsAt(0.9, 'full');
      await sheet.pressHandleKey('{Enter}');
      await expect(sheet.focusedElement).toBe(sheet.handle);
      await restsAt(0.5, 'half');
      await expect(onDetentChange).toHaveBeenCalledTimes(2);
    });
    await step('A slow drag goes to the nearest height', async () => {
      await sheet.startDrag(view * -0.1);
      await expect(sheet.coverage).toBeCloseTo(0.6, 2);
      await holdStill();
      await sheet.endDrag();
      await restsAt(0.5, 'half');
      await expect(onDetentChange).toHaveBeenCalledTimes(2);
      await sheet.startDrag(view * -0.3);
      await holdStill();
      await sheet.endDrag();
      await restsAt(0.9, 'full');
      await sheet.startDrag(view * 0.3);
      await holdStill();
      await sheet.endDrag();
      await restsAt(0.5, 'half');
      await expect(onDetentChange).toHaveBeenCalledTimes(4);
    });
    await step('It cannot be dragged above full height', async () => {
      await sheet.startDrag(view * -0.48);
      await expect(sheet.coverage).toBeCloseTo(0.9, 2);
      await holdStill();
      await sheet.endDrag();
      await restsAt(0.9, 'full');
    });
    await step('A flick goes to the next height, then closes', async () => {
      await flick(sheet, view * 0.1, () => sheet.host.detent === 'half');
      await restsAt(0.5, 'half');
      await flick(sheet, view * -0.1, () => sheet.host.detent === 'full');
      await restsAt(0.9, 'full');
      await flick(sheet, view * 0.1, () => sheet.host.detent === 'half');
      await restsAt(0.5, 'half');
      await flick(sheet, view * 0.1, () => !sheet.isOpen);
      await expect(sheet.focusedElement).toBe(opener);
      await rendered(() => expect(sheet.isShowing).toBe(false));
    });
    await step('It opens at half again after closing at full height', async () => {
      await userEvent.click(opener);
      await restsAt(0.5, 'half');
      await sheet.clickHandle();
      await restsAt(0.9, 'full');
      await sheet.pressEscape();
      await rendered(() => expect(sheet.isShowing).toBe(false));
      await userEvent.click(opener);
      await restsAt(0.5, 'half');
    });
    await step('Pressing the handle while it slides out changes nothing', async () => {
      onDetentChange.mockClear();
      await sheet.pressEscape();
      await rendered(() => expect(sheet.isOpen).toBe(false));
      await sheet.clickHandle();
      await expect(onDetentChange).not.toHaveBeenCalled();
      await rendered(() => expect(sheet.isShowing).toBe(false));
      await userEvent.click(opener);
      await restsAt(0.5, 'half');
    });
    await step('A slow drag from half, past half of what shows, closes it', async () => {
      await sheet.startDrag(view * 0.3);
      await holdStill();
      await sheet.endDrag();
      await rendered(() => expect(sheet.isOpen).toBe(false));
    });
    await step('A height the app sets stays, and fires no event', async () => {
      await rendered(() => expect(sheet.isShowing).toBe(false));
      onDetentChange.mockClear();
      sheet.host.detent = 'full';
      await userEvent.click(opener);
      await restsAt(0.9, 'full');
      await sheet.pressEscape();
      await rendered(() => expect(sheet.isShowing).toBe(false));
      await expect(sheet.host.detent).toBe('full');
      await expect(onDetentChange).not.toHaveBeenCalled();
    });
  },
};

export const DetentsLight = inTheme('light', detents);
export const DetentsDark = inTheme('dark', detents);

// ---- Standard: in the page flow, no focus change ----

const standard: Story = {
  render: () => <Page id="sheet-standard" side="inline-end" standard />,
  play: async ({ canvasElement, userEvent }) => {
    const sheet = KpziSheetObject.get(canvasElement, /Copy link/, { user: userEvent });
    const opener = canvasElement.querySelector<HTMLButtonElement>('button')!;
    await userEvent.click(opener);
    await expect(sheet.isShowing).toBe(true);
    await expect(sheet.element).toBe('aside');
    await expect(sheet.isModal).toBe(false);
    await expect(sheet.focusedElement).toBe(opener);
    await expect(sheet.accessibleName).toBe('Share');
    await expect(sheet.hasHandleButton).toBe(false);
  },
};

export const StandardLight = inTheme('light', standard);
export const StandardDark = inTheme('dark', standard);

// ---- Side sheet placement, both directions ----

const sidePlacement: Story = {
  render: () => <Page id="sheet-side" side="inline-end" />,
  play: async ({ canvasElement, userEvent }) => {
    const sheet = KpziSheetObject.get(canvasElement, /Copy link/, { user: userEvent });
    await userEvent.click(canvasElement.querySelector('button')!);
    const rtl = getComputedStyle(canvasElement).direction === 'rtl';
    const width = document.documentElement.clientWidth;
    // The side sheet slides in to the inline end: the right edge left-to-right, the left edge
    // right-to-left.
    await rendered(() =>
      rtl
        ? expect(Math.round(sheet.placement.left)).toBe(0)
        : expect(Math.round(sheet.placement.right)).toBe(width),
    );
    await expect(sheet.placement.width).toBeLessThan(width);
    await sheet.pressEscape();
    await rendered(() => expect(sheet.isOpen).toBe(false));
  },
};

export const SidePlacementLight = inTheme('light', sidePlacement);
export const SidePlacementDark = inTheme('dark', sidePlacement);
export const SidePlacementRtlLight = inTheme('light', inDirection('rtl', sidePlacement));
export const SidePlacementRtlDark = inTheme('dark', inDirection('rtl', sidePlacement));
