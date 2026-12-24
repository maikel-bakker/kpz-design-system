import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';
import { inDirection, inTheme } from '../../testing';
import './index';
import type {} from './jsx';
import type { KpziSheet } from './kpzi-sheet';
import { KpziSheetObject } from './kpzi-sheet.object';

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
  onCloseRequest,
}: {
  id: string;
  side?: 'block-end' | 'inline-end';
  standard?: boolean;
  onCloseRequest?: (event: Event) => void;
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
      headline="Share"
      ref={(el: KpziSheet | null) => {
        if (el && onCloseRequest) el.addEventListener('close-request', onCloseRequest);
      }}
    >
      <button type="button" className="kpzi-button">
        Copy link
      </button>
      <button type="button" className="kpzi-button" onClick={() => sheetById(id)?.hide()}>
        Close
      </button>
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
      await waitFor(() => expect(sheet.isOpen).toBe(false));
      await expect(sheet.focusedElement).toBe(opener);
      // It fades out with the motion tokens, then leaves the layout.
      await waitFor(() => expect(sheet.isShowing).toBe(false));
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
    await waitFor(() => expect(sheet.isOpen).toBe(false));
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
      await waitFor(() => expect(sheet.isOpen).toBe(false));
    });
  },
};

export const CloseRequestLight = inTheme('light', closeRequest);
export const CloseRequestDark = inTheme('dark', closeRequest);

// ---- The handle: press or drag to dismiss (modal bottom sheet) ----

/** Longer than the time after which a pointer held still no longer counts as a flick. */
const holdStill = () => new Promise((resolve) => setTimeout(resolve, 120));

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
      await waitFor(() => expect(sheet.isOpen).toBe(false));
      await expect(sheet.focusedElement).toBe(opener);
    });
    await step('So does a click', async () => {
      await userEvent.click(opener);
      await sheet.clickHandle();
      await waitFor(() => expect(sheet.isOpen).toBe(false));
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
      await waitFor(() => expect(sheet.isSettled).toBe(true));
    };
    await step('A short drag moves the sheet, then it springs back', async () => {
      await open();
      const top = sheet.placement.top;
      await sheet.startDrag(40);
      await expect(sheet.placement.top - top).toBeCloseTo(40, 0);
      await holdStill();
      await sheet.endDrag();
      await expect(sheet.isOpen).toBe(true);
      await waitFor(() => expect(sheet.isSettled).toBe(true));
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
      await waitFor(() => expect(sheet.isOpen).toBe(false));
      await expect(sheet.focusedElement).toBe(opener);
      await waitFor(() => expect(sheet.isShowing).toBe(false));
    });
    await step('A quick flick closes it sooner', async () => {
      await open();
      await sheet.startDrag(40);
      await sheet.endDrag();
      await waitFor(() => expect(sheet.isOpen).toBe(false));
      await waitFor(() => expect(sheet.isShowing).toBe(false));
    });
    await step('By touch, the headline drags it too', async () => {
      await open();
      await sheet.startDrag(sheet.placement.height * 0.6, 'headline');
      await holdStill();
      await sheet.endDrag('headline');
      await waitFor(() => expect(sheet.isOpen).toBe(false));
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
    await waitFor(() => expect(sheet.isSettled).toBe(true));
    await sheet.startDrag(sheet.placement.height * 0.6);
    await sheet.endDrag();
    await expect(sheet.isOpen).toBe(true);
    // It springs back to where it was.
    await waitFor(() => expect(sheet.isSettled).toBe(true));
    await sheet.clickHandle();
    await expect(sheet.isOpen).toBe(true);
  },
};

export const DragCancelledLight = inTheme('light', dragCancelled);
export const DragCancelledDark = inTheme('dark', dragCancelled);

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
    await waitFor(() =>
      rtl
        ? expect(Math.round(sheet.placement.left)).toBe(0)
        : expect(Math.round(sheet.placement.right)).toBe(width),
    );
    await expect(sheet.placement.width).toBeLessThan(width);
    await sheet.pressEscape();
    await waitFor(() => expect(sheet.isOpen).toBe(false));
  },
};

export const SidePlacementLight = inTheme('light', sidePlacement);
export const SidePlacementDark = inTheme('dark', sidePlacement);
export const SidePlacementRtlLight = inTheme('light', inDirection('rtl', sidePlacement));
export const SidePlacementRtlDark = inTheme('dark', inDirection('rtl', sidePlacement));
