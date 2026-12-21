import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { inDirection, inTheme, tokenColor } from '../../testing';
import '../icon/index';
import type {} from '../icon/jsx';
import '../../icons/favorite';
import './index';
import type {} from './jsx';
import { KpziBadgeObject } from './kpzi-badge.object';

/**
 * Interaction tests for `<kpzi-badge>`. Each behaviour is exported once per theme (`inTheme`). All
 * interaction goes through `KpziBadgeObject`. Run them with `npm run test-storybook`.
 */
const meta: Meta = {
  title: 'Components/Badge/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
};

export default meta;
type Story = StoryObj;

// ---- Renders ----

const renders: Story = {
  render: () => <kpzi-badge value={3} />,
  play: async ({ canvasElement, userEvent, step }) => {
    const component = await KpziBadgeObject.find(canvasElement, '3', {
      user: userEvent,
    });
    await step('Renders the HTML/CSS layer class with the count variant', async () => {
      await expect(component.inner.classList.contains('kpzi-badge')).toBe(true);
      await expect(component.variant).toBe('count');
    });
    await step('The HTML/CSS layer applies: the fill comes from its token', async () => {
      await expect(component.backgroundColor).toBe(
        tokenColor(component.host, '--kpzi-badge-background'),
      );
    });
  },
};

export const RendersLight = inTheme('light', renders);
export const RendersDark = inTheme('dark', renders);

const dotAndMax: Story = {
  render: () => (
    <>
      <kpzi-badge />
      <kpzi-badge value={1000} max={999} />
    </>
  ),
  play: async ({ canvasElement, userEvent }) => {
    const badges = KpziBadgeObject.all(canvasElement, { user: userEvent });
    await expect(badges[0].isDecorative).toBe(true);
    await expect(badges[0].displayText).toBe('');
    await expect(badges[1].displayText).toBe('999+');
  },
};
export const DotAndMaxLight = inTheme('light', dotAndMax);
export const DotAndMaxDark = inTheme('dark', dotAndMax);

const labelled: Story = {
  render: () => <kpzi-badge value={3} label="3 new notifications" />,
  play: async ({ canvasElement, userEvent }) => {
    const badge = KpziBadgeObject.get(canvasElement, '3', { user: userEvent });
    await expect(badge.isDecorative).toBe(false);
    await expect(badge.accessibleName).toBe('3 new notifications');
  },
};
export const LabelledLight = inTheme('light', labelled);
export const LabelledDark = inTheme('dark', labelled);

// ---- Placement ----

/** A count and a dot badge on icon buttons: both overhang the block-start, inline-end corner. */
const anchored: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--kpzi-space-6)' }}>
      <button className="kpzi-icon-button" type="button" aria-label="Saved items, 3 new">
        <span className="kpzi-badge-anchor">
          <kpzi-icon name="favorite" />
          <kpzi-badge value={3} />
        </span>
      </button>
      <button className="kpzi-icon-button" type="button" aria-label="Saved items, new">
        <span className="kpzi-badge-anchor">
          <kpzi-icon name="favorite" />
          <kpzi-badge />
        </span>
      </button>
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const [count, dot] = KpziBadgeObject.all(canvasElement, { user: userEvent });
    await step(
      'The count starts 12px inside the inline end, grows outward and overhangs the top by 6px',
      async () => {
        await expect(count.inlineOverlap).toBeCloseTo(12, 0);
        await expect(count.inlineEndOverhang).toBeGreaterThan(0);
        await expect(count.blockStartOverhang).toBeCloseTo(6, 0);
      },
    );
    await step('The dot overhangs them by 2px', async () => {
      await expect(dot.inlineEndOverhang).toBeCloseTo(2, 0);
      await expect(dot.blockStartOverhang).toBeCloseTo(2, 0);
    });
    await step('Both stay decorative: the meaning is in the button name', async () => {
      await expect(count.isDecorative).toBe(true);
      await expect(dot.isDecorative).toBe(true);
    });
  },
};

export const AnchoredLight = inTheme('light', anchored);
export const AnchoredDark = inTheme('dark', anchored);
export const AnchoredRtlLight = inTheme('light', inDirection('rtl', anchored));
export const AnchoredRtlDark = inTheme('dark', inDirection('rtl', anchored));
