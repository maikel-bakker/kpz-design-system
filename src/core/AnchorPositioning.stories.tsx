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
          'A native button and popover using the shared core anchor-positioning helper, the contract Tooltip, Menu and Popover use. Use the Anchoring toolbar switch to see the JavaScript fallback that browsers without CSS anchor positioning get (#118).',
      },
    },
  },
};

export default meta;
type Story = StoryObj;

function AnchorSpecimen({ clamped = false }: { clamped?: boolean }) {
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
          ...(clamped
            ? { insetBlockStart: 'calc(50vb - 20px)', insetInlineStart: 'calc(50vi - 60px)' }
            : { insetBlockEnd: '8px', insetInlineEnd: '8px' }),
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
          ...(clamped
            ? { boxSizing: 'border-box', inlineSize: '90vi', blockSize: '70vb' }
            : { maxInlineSize: '20rem' }),
          padding: 'var(--kpzi-space-4)',
          border: '1px solid var(--kpzi-color-border-strong)',
          borderRadius: 'var(--kpzi-radius-md)',
          background: 'var(--kpzi-color-surface-overlay)',
          color: 'var(--kpzi-color-text)',
          boxShadow: 'var(--kpzi-elevation-2)',
          font: 'var(--kpzi-type-body)',
        }}
      >
        {clamped
          ? 'Too large for any side of the trigger: no flip fits, so the overlay is shifted and clamped into the viewport, and its content would scroll.'
          : 'This overlay flips inward when the viewport edge leaves no room below the trigger.'}
      </div>
    </div>
  );
}

const edgeFlip: Story = {
  render: () => <AnchorSpecimen />,
  play: async ({ canvasElement, userEvent, step, globals }) => {
    const button = canvasElement.querySelector<HTMLButtonElement>('button');
    const overlay = canvasElement.querySelector<HTMLElement>('[role="dialog"]');
    if (!button || !overlay) throw new Error('Anchor specimen did not render its controls.');

    await step('Open the native popover', async () => {
      await userEvent.click(button);
      await expect(overlay.matches(':popover-open')).toBe(true);
    });

    await step('Keep the flipped overlay inside the viewport', async () => {
      // The fallback (#118) places the overlay before the next paint.
      await new Promise((resolve) => requestAnimationFrame(resolve));
      const box = overlay.getBoundingClientRect();
      await expect(box.top).toBeGreaterThanOrEqual(0);
      await expect(box.left).toBeGreaterThanOrEqual(0);
      await expect(box.right).toBeLessThanOrEqual(window.innerWidth + 0.5);
      await expect(box.bottom).toBeLessThanOrEqual(window.innerHeight + 0.5);
    });

    const fallback =
      globals.kpziAnchoring === 'fallback' || !CSS.supports('anchor-name: --kpzi-anchor-test');
    await step(
      fallback
        ? 'Flip above the trigger, then to its inline end alignment (fallback)'
        : 'Flip above the trigger, aligned with its inline start',
      async () => {
        const box = overlay.getBoundingClientRect();
        const trigger = button.getBoundingClientRect();
        const rtl = getComputedStyle(button).direction === 'rtl';
        // No room below, so flip-block applies. Inline, this `inline-size: auto` overlay differs by
        // path: native anchor positioning shrinks it into the space beside the trigger, keeping
        // its start alignment; the fallback measures its content size and flips the alignment.
        // Overlays should size to their content (foundations.md "Positioning").
        await expect(box.bottom).toBeCloseTo(trigger.top - 4, 0);
        const alignedEnd = fallback;
        if (rtl === alignedEnd) await expect(box.left).toBeCloseTo(trigger.left, 0);
        else await expect(box.right).toBeCloseTo(trigger.right, 0);
      },
    );
  },
};

export const EdgeFlipLight = inTheme('light', inDirection('ltr', edgeFlip));
export const EdgeFlipDark = inTheme('dark', inDirection('ltr', edgeFlip));
export const EdgeFlipRtlLight = inTheme('light', inDirection('rtl', edgeFlip));
export const EdgeFlipRtlDark = inTheme('dark', inDirection('rtl', edgeFlip));

/**
 * Reflow (#172): an overlay larger than the space on every side of its trigger. No flip fits, so
 * it is shifted and clamped into the viewport, 4px from the edges where there is room.
 */
const clamped: Story = {
  render: () => <AnchorSpecimen clamped />,
  play: async ({ canvasElement, userEvent, step }) => {
    const button = canvasElement.querySelector<HTMLButtonElement>('button');
    const overlay = canvasElement.querySelector<HTMLElement>('[role="dialog"]');
    if (!button || !overlay) throw new Error('Anchor specimen did not render its controls.');

    await step('Open the native popover', async () => {
      await userEvent.click(button);
      await expect(overlay.matches(':popover-open')).toBe(true);
    });
    await step('Clamp it inside the viewport', async () => {
      await new Promise((resolve) => requestAnimationFrame(resolve));
      const box = overlay.getBoundingClientRect();
      const view = document.documentElement;
      await expect(box.top).toBeGreaterThanOrEqual(3.5);
      await expect(box.left).toBeGreaterThanOrEqual(3.5);
      await expect(box.right).toBeLessThanOrEqual(view.clientWidth - 3.5);
      await expect(box.bottom).toBeLessThanOrEqual(view.clientHeight - 3.5);
    });
  },
};

export const ClampedLight = inTheme('light', inDirection('ltr', clamped));
export const ClampedDark = inTheme('dark', inDirection('ltr', clamped));
export const ClampedRtlLight = inTheme('light', inDirection('rtl', clamped));
export const ClampedRtlDark = inTheme('dark', inDirection('rtl', clamped));
