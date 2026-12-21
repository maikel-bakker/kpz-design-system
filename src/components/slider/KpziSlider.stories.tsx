import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties } from 'react';
import './index';
import type {} from './jsx';

const meta: Meta = {
  title: 'Components/Slider',
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj;

export const Playground: Story = {
  render: () => (
    <div style={{ maxWidth: 480 }}>
      <kpzi-slider label="Volume" value={40} min={0} max={100} />
    </div>
  ),
};

export const DiscreteTicks: Story = {
  render: () => (
    <div style={{ maxWidth: 480 }}>
      <kpzi-slider label="Brightness" value={60} min={0} max={100} step={10} ticks labeled />
    </div>
  ),
};

export const Range: Story = {
  render: () => (
    <div style={{ maxWidth: 480 }}>
      <kpzi-slider
        label="Price"
        range
        value-start={20}
        value-end={80}
        labeled
        value-text="€20 to €80"
      />
    </div>
  ),
};

export const WithHelpAndError: Story = {
  render: () => (
    <div style={{ maxWidth: 480 }}>
      <kpzi-slider label="Zoom" value={25} helper="Choose a zoom level." />
      <kpzi-slider label="Invalid zoom" value={0} error="Choose a value above zero." />
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <div style={{ maxWidth: 480 }}>
      <kpzi-slider label="Notifications" value={50} disabled />
    </div>
  ),
};

export const HtmlCss: Story = {
  name: 'HTML/CSS',
  parameters: { controls: { disable: true } },
  render: () => (
    <label className="kpzi-slider" style={{ maxWidth: 480 }}>
      <span className="kpzi-slider__label">Volume</span>
      <span
        className="kpzi-slider__track"
        style={{ '--kpzi-slider-value': '40%' } as CSSProperties}
      >
        <input className="kpzi-slider__input" type="range" min="0" max="100" defaultValue="40" />
      </span>
    </label>
  ),
};

export const Themes: Story = {
  name: 'Light and dark',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-row" style={{ alignItems: 'stretch' }}>
      {(['light', 'dark'] as const).map((theme) => (
        <section
          key={theme}
          data-kpzi-theme={theme}
          className="sb-column"
          style={{ padding: 'var(--kpzi-space-6)', background: 'var(--kpzi-color-canvas)' }}
        >
          <kpzi-slider label={`${theme} volume`} value={40} />
        </section>
      ))}
    </div>
  ),
};
