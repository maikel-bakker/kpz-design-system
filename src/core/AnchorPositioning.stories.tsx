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

function AnchorSpecimen() {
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
          insetBlockEnd: '8px',
          insetInlineEnd: '8px',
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
          maxInlineSize: '20rem',
          padding: 'var(--kpzi-space-4)',
          border: '1px solid var(--kpzi-color-border-strong)',
          borderRadius: 'var(--kpzi-radius-md)',
          background: 'var(--kpzi-color-surface-overlay)',
          color: 'var(--kpzi-color-text)',
          boxShadow: 'var(--kpzi-elevation-2)',
          font: 'var(--kpzi-type-body)',
        }}
      >
        This overlay flips inward when the viewport edge leaves no room below the trigger.
      </div>
    </div>
  );
}

const edgeFlip: Story = {
  render: () => <AnchorSpecimen />,
  play: async ({ canvasElement, userEvent, step }) => {
    const button = canvasElement.querySelector<HTMLButtonElement>('button');
    const overlay = canvasElement.querySelector<HTMLElement>('[role="dialog"]');
    if (!button || !overlay) throw new Error('Anchor specimen did not render its controls.');

    await step('Open the native popover', async () => {
      await userEvent.click(button);
      await expect(overlay.matches(':popover-open')).toBe(true);
    });

    const supports =
      typeof CSS !== 'undefined' &&
      typeof CSS.supports === 'function' &&
      CSS.supports('anchor-name: --kpzi-anchor-test');
    if (!supports) {
      // Anchor positioning is intentionally a progressive enhancement until #118 lands.
      await step(
        'Anchor positioning is unavailable in this engine; viewport assertion deferred to #118',
        async () => {},
      );
      return;
    }

    await step('Keep the flipped overlay inside the viewport', async () => {
      const box = overlay.getBoundingClientRect();
      await expect(box.top).toBeGreaterThanOrEqual(0);
      await expect(box.left).toBeGreaterThanOrEqual(0);
      await expect(box.right).toBeLessThanOrEqual(window.innerWidth + 0.5);
      await expect(box.bottom).toBeLessThanOrEqual(window.innerHeight + 0.5);
    });

    await step('Flip above the trigger, aligned with its inline start', async () => {
      const box = overlay.getBoundingClientRect();
      const trigger = button.getBoundingClientRect();
      const rtl = getComputedStyle(button).direction === 'rtl';
      // No room below, so flip-block applies. Inline, the overlay shrinks to the space it has
      // rather than overflowing, so it keeps its start alignment.
      await expect(box.bottom).toBeCloseTo(trigger.top - 4, 0);
      if (rtl) await expect(box.right).toBeCloseTo(trigger.right, 0);
      else await expect(box.left).toBeCloseTo(trigger.left, 0);
    });
  },
};

export const EdgeFlipLight = inTheme('light', inDirection('ltr', edgeFlip));
export const EdgeFlipDark = inTheme('dark', inDirection('ltr', edgeFlip));
export const EdgeFlipRtlLight = inTheme('light', inDirection('rtl', edgeFlip));
export const EdgeFlipRtlDark = inTheme('dark', inDirection('rtl', edgeFlip));
