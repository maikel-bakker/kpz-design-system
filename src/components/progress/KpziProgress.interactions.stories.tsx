import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, spyOn, waitFor } from 'storybook/test';
import { inTheme } from '../../testing';
import './index';
import type {} from './jsx';
import { KpziProgressObject } from './kpzi-progress.object';
import { KpziProgress } from './react';

const meta: Meta = {
  title: 'Components/Progress/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
};

export default meta;
type Story = StoryObj;

const states: Story = {
  render: () => (
    <div className="sb-column">
      <kpzi-progress value={40} max={100} label="Uploading report.pdf" value-text="40 percent" />
      <kpzi-progress shape="circular" size="sm" value={40} max={100} label="Saving" />
      <kpzi-progress label="Loading results" />
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    const determinate = await KpziProgressObject.find(canvasElement, 'Uploading report.pdf');
    const circular = await KpziProgressObject.find(canvasElement, 'Saving');
    const indeterminate = await KpziProgressObject.find(canvasElement, 'Loading results');
    await step('Uses the native progressbar for determinate state', async () => {
      await expect(determinate.inner.tagName).toBe('PROGRESS');
      await expect(determinate.value).toBe(40);
      await expect(determinate.max).toBe(100);
      await expect(determinate.isIndeterminate).toBe(false);
      await expect(determinate.valueText).toBe('40 percent');
    });
    await step('Applies the circular shape and compact size', async () => {
      await expect(circular.shape).toBe('circular');
      await expect(circular.size).toBe('sm');
      await expect(circular.inner.classList.contains('kpzi-progress--circular')).toBe(true);
      await expect(circular.inner.style.getPropertyValue('--kpzi-progress-value')).toBe('0.4');
    });
    await step('The indicator token reaches the rendered output', async () => {
      // Resolve the token independently of the component, in the same theme.
      const probe = document.createElement('span');
      probe.style.color = 'var(--kpzi-progress-indicator)';
      canvasElement.append(probe);
      const indicator = getComputedStyle(probe).color;
      probe.remove();
      await expect(determinate.renderedIndicatorColor).toBe(indicator);
      // The native fill rule survives parsing in this engine and uses the token.
      await expect(determinate.nativeFillBackground).toContain('--kpzi-progress-indicator');
      // The circular arc is a conic gradient drawn in the indicator colour.
      await expect(circular.renderedBackgroundImage).toContain('conic-gradient');
      await expect(circular.renderedBackgroundImage).toContain(indicator);
    });
    await step('Absence of value produces an indeterminate progressbar', async () => {
      await expect(indeterminate.isIndeterminate).toBe(true);
      await expect(indeterminate.inner.hasAttribute('value')).toBe(false);
    });
  },
};

export const StatesLight = inTheme('light', states);
export const StatesDark = inTheme('dark', states);

// ---- Nothing done yet ----

const zero: Story = {
  render: () => (
    <div className="sb-column">
      <KpziProgress value={0} max={3} label="Workouts" valueText="0 of 3 workouts" />
      <KpziProgress shape="circular" value={0} max={3} label="Workouts, circular" />
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step('0 from React is an empty bar, not an indeterminate one', async () => {
      for (const label of ['Workouts', 'Workouts, circular']) {
        const progress = await KpziProgressObject.find(canvasElement, label);
        await expect(progress.value).toBe(0);
        await expect(progress.inner.value).toBe(0);
        await expect(progress.isIndeterminate).toBe(false);
      }
    });
  },
};

export const ZeroLight = inTheme('light', zero);
export const ZeroDark = inTheme('dark', zero);

// ---- Label warning ----

const labelRequired: Story = {
  render: () => <div data-testid="slot" />,
  play: async ({ canvasElement, step }) => {
    const container = canvasElement.querySelector<HTMLElement>('[data-testid="slot"]')!;
    const warn = spyOn(console, 'warn').mockImplementation(() => {});
    const named = document.createElement('kpzi-progress');
    const unnamed = document.createElement('kpzi-progress');
    try {
      await step('A labelled progress indicator does not warn', async () => {
        named.shape = 'circular';
        named.label = 'Loading';
        container.append(named);
        // The check runs in a microtask, so it is done after a task.
        await new Promise((resolve) => window.setTimeout(resolve));
        await expect(warn).not.toHaveBeenCalled();
      });
      await step('An unlabelled one warns once, also after reconnecting', async () => {
        container.append(unnamed);
        await waitFor(() => expect(warn).toHaveBeenCalledTimes(1));
        await expect(warn).toHaveBeenCalledWith(expect.stringContaining('`label`'), unnamed);
        unnamed.remove();
        container.append(unnamed);
        await new Promise((resolve) => window.setTimeout(resolve));
        await expect(warn).toHaveBeenCalledTimes(1);
      });
    } finally {
      named.remove();
      unnamed.remove();
      warn.mockRestore();
    }
  },
};

export const LabelRequiredLight = inTheme('light', labelRequired);
export const LabelRequiredDark = inTheme('dark', labelRequired);
