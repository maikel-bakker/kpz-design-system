import { useEffect, useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { inDirection, inTheme } from '../testing';
import { anchorPositioningStyles, positionAnchor } from './anchor';

const meta: Meta = {
  title: 'Foundations/Anchor positioning',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'A native button and popover using the shared core anchor-positioning helper. Tooltip, Menu and Popover will adopt this same contract.',
      },
    },
  },
};

export default meta;
type Story = StoryObj;

type Corner = 'start' | 'end';

/** `corner="end"` pins the trigger to the block-end, inline-end corner, where the overlay flips. */
function AnchorSpecimen({ corner }: { corner: Corner }) {
  const anchor = useRef<HTMLButtonElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const style = document.createElement('style');
    style.dataset.kpziAnchorStory = '';
    style.textContent = anchorPositioningStyles;
    document.head.append(style);

    if (!anchor.current || !overlay.current) return () => style.remove();
    const dispose = positionAnchor(anchor.current, overlay.current, {
      placement: 'block-end-start',
    });
    return () => {
      dispose();
      style.remove();
    };
  }, []);

  const toggle = () => {
    const popover = overlay.current;
    if (!popover) return;
    if (popover.matches(':popover-open')) popover.hidePopover();
    else popover.showPopover();
  };

  return (
    <div
      style={{
        blockSize: '100vh',
        position: 'relative',
        background: 'var(--kpzi-color-canvas)',
        color: 'var(--kpzi-color-text)',
      }}
    >
      <button
        ref={anchor}
        type="button"
        aria-expanded={open}
        aria-controls="kpzi-anchor-specimen-popover"
        onClick={toggle}
        style={{
          position: 'fixed',
          ...(corner === 'end'
            ? { insetBlockEnd: '8px', insetInlineEnd: '8px' }
            : { insetBlockStart: '8px', insetInlineStart: '8px' }),
          padding: '8px 16px',
          border: '1px solid var(--kpzi-color-border-strong)',
          borderRadius: 'var(--kpzi-radius-md)',
          background: 'var(--kpzi-color-surface)',
          color: 'var(--kpzi-color-text)',
          font: 'var(--kpzi-type-label)',
        }}
      >
        Open anchored overlay
      </button>
      <div
        ref={overlay}
        id="kpzi-anchor-specimen-popover"
        popover="manual"
        role="dialog"
        aria-label="Anchored overlay"
        onToggle={(event) => setOpen(event.newState === 'open')}
        style={{
          // Wider than the trigger, so in the corner the overlay overflows on both axes and
          // needs both flips.
          inlineSize: '20rem',
          boxSizing: 'border-box',
          padding: 'var(--kpzi-space-4)',
          border: '1px solid var(--kpzi-color-border-strong)',
          borderRadius: 'var(--kpzi-radius-md)',
          background: 'var(--kpzi-color-surface-overlay)',
          color: 'var(--kpzi-color-text)',
          boxShadow: 'var(--kpzi-elevation-2)',
          font: 'var(--kpzi-type-body)',
        }}
      >
        {corner === 'end'
          ? 'This overlay flips inward when the viewport edge leaves no room below the trigger.'
          : 'This overlay sits below the trigger, aligned to its inline start.'}
      </div>
    </div>
  );
}

const supportsAnchorPositioning = () =>
  typeof CSS !== 'undefined' &&
  typeof CSS.supports === 'function' &&
  CSS.supports('anchor-name: --kpzi-anchor-test');

/** The default gap, `space.1`. */
const GAP = 4;

const near = async (actual: number, expected: number) => {
  await expect(Math.abs(actual - expected)).toBeLessThanOrEqual(1);
};

const placementStory = (corner: Corner): Story => ({
  render: () => <AnchorSpecimen corner={corner} />,
  play: async ({ canvasElement, userEvent, step }) => {
    const button = canvasElement.querySelector<HTMLButtonElement>('button');
    const overlay = canvasElement.querySelector<HTMLElement>('[role="dialog"]');
    if (!button || !overlay) throw new Error('Anchor specimen did not render its controls.');

    await step('Open the native popover', async () => {
      await userEvent.click(button);
      await expect(overlay.matches(':popover-open')).toBe(true);
    });

    if (!supportsAnchorPositioning()) {
      // Anchor positioning is a progressive enhancement until the fallback lands:
      // https://github.com/maikel-bakker/kpz-design-system/issues/118
      await step('Anchor positioning is unavailable in this engine (#118)', async () => {});
      return;
    }

    const rtl = getComputedStyle(document.documentElement).direction === 'rtl';
    const trigger = button.getBoundingClientRect();
    const box = overlay.getBoundingClientRect();

    if (corner === 'end') {
      await step('Flip the overlay above the trigger, a 4px gap away', async () => {
        await near(box.bottom, trigger.top - GAP);
      });
      await step("Flip the overlay to end at the trigger's inline end", async () => {
        await near(rtl ? box.left : box.right, rtl ? trigger.left : trigger.right);
      });
    } else {
      await step('Place the overlay below the trigger, a 4px gap away', async () => {
        await near(box.top, trigger.bottom + GAP);
      });
      await step("Align the overlay with the trigger's inline start", async () => {
        await near(rtl ? box.right : box.left, rtl ? trigger.right : trigger.left);
      });
    }

    await step('Keep the overlay inside the viewport', async () => {
      await expect(box.top).toBeGreaterThanOrEqual(-0.5);
      await expect(box.left).toBeGreaterThanOrEqual(-0.5);
      await expect(box.right).toBeLessThanOrEqual(window.innerWidth + 0.5);
      await expect(box.bottom).toBeLessThanOrEqual(window.innerHeight + 0.5);
    });
  },
});

const placement = placementStory('start');
const edgeFlip = placementStory('end');

export const PlacementLight = inTheme('light', inDirection('ltr', placement));
export const PlacementDark = inTheme('dark', inDirection('ltr', placement));
export const PlacementRtlLight = inTheme('light', inDirection('rtl', placement));
export const PlacementRtlDark = inTheme('dark', inDirection('rtl', placement));
export const EdgeFlipLight = inTheme('light', inDirection('ltr', edgeFlip));
export const EdgeFlipDark = inTheme('dark', inDirection('ltr', edgeFlip));
export const EdgeFlipRtlLight = inTheme('light', inDirection('rtl', edgeFlip));
export const EdgeFlipRtlDark = inTheme('dark', inDirection('rtl', edgeFlip));
