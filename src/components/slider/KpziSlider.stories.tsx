import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties } from 'react';
import './index';
import type {} from './jsx';
import '../button/index';
import type {} from '../button/jsx';

const meta: Meta = {
  title: 'Components/Slider',
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj;

const column: CSSProperties = {
  display: 'grid',
  gap: 'var(--kpzi-space-6)',
  maxInlineSize: '420px',
};

export const Playground: Story = {
  render: () => (
    <div style={column}>
      <kpzi-slider label="Volume" value={40} />
    </div>
  ),
};

/** Discrete: snaps to `step`, with a tick at each step and a value label while focused. */
export const DiscreteTicks: Story = {
  render: () => (
    <div style={column}>
      <kpzi-slider label="Brightness" value={60} step={10} ticks labeled />
    </div>
  ),
};

/** Range: two thumbs, each with its own name and value text. Press the track to move the nearest. */
export const Range: Story = {
  render: () => (
    <div style={column}>
      <kpzi-slider
        label="Price"
        label-start="Minimum price"
        label-end="Maximum price"
        range
        value-start={20}
        value-end={80}
        step={5}
        labeled
        value-text-start="€20"
        value-text-end="€80"
      />
    </div>
  ),
};

export const WithHelpAndError: Story = {
  render: () => (
    <div style={column}>
      <kpzi-slider label="Zoom" value={25} helper="Choose a zoom level." />
      <kpzi-slider label="Volume limit" value={0} error="Choose a value above zero." />
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <div style={column}>
      <kpzi-slider label="Notification volume" value={50} disabled />
      <kpzi-slider label="Brightness" value={60} step={20} ticks disabled />
    </div>
  ),
};

/** In a form: submits `name=value`; Reset restores the initial value. */
export const InAForm: Story = {
  render: () => (
    <form style={column} onSubmit={(event) => event.preventDefault()}>
      <kpzi-slider label="Volume" name="volume" value={40} />
      <div style={{ display: 'flex', gap: 'var(--kpzi-space-2)' }}>
        <kpzi-button type="reset">Reset</kpzi-button>
        <kpzi-button type="submit" variant="primary">
          Save
        </kpzi-button>
      </div>
    </form>
  ),
};

export const LongLabel: Story = {
  render: () => (
    <div style={{ ...column, maxInlineSize: '240px' }}>
      <kpzi-slider label="Maximum download speed for background updates" value={70} />
    </div>
  ),
};

/** The HTML/CSS layer on a plain native range input: no JavaScript, no Web Component. */
export const HtmlCss: Story = {
  name: 'HTML/CSS',
  parameters: { controls: { disable: true } },
  render: () => (
    <label className="kpzi-slider" style={{ maxInlineSize: '420px' }}>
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

/**
 * The script the Slider page documents for a plain-HTML range: it paints the active track, keeps the
 * thumbs from crossing and moves the nearest thumb to a press on the track (WCAG 2.5.7).
 */
function enhanceRange(track: HTMLElement): void {
  const [start, end] = track.querySelectorAll<HTMLInputElement>('input');
  const min = Number(start.min);
  const scale = Number(start.max) - min;
  const paint = () => {
    track.style.setProperty(
      '--kpzi-slider-start',
      `${((start.valueAsNumber - min) / scale) * 100}%`,
    );
    track.style.setProperty('--kpzi-slider-end', `${((end.valueAsNumber - min) / scale) * 100}%`);
  };
  track.addEventListener('input', (event) => {
    if (start.valueAsNumber > end.valueAsNumber) {
      if (event.target === start) start.value = end.value;
      else end.value = start.value;
    }
    paint();
  });
  track.addEventListener('pointerdown', (event) => {
    if (event.target !== track || start.disabled) return;
    const box = track.getBoundingClientRect();
    const rtl = getComputedStyle(track).direction === 'rtl';
    const offset = rtl ? box.right - event.clientX : event.clientX - box.left;
    const value = min + (offset / box.width) * scale;
    const toStart = Math.abs(value - start.valueAsNumber);
    const toEnd = Math.abs(value - end.valueAsNumber);
    const nearest = toStart < toEnd || (toStart === toEnd && value < start.valueAsNumber);
    const input = nearest ? start : end;
    event.preventDefault();
    input.focus();
    input.value = String(value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

/** Range in the HTML/CSS layer: two native range inputs over one track, each with its own name. */
export const HtmlCssRange: Story = {
  name: 'HTML/CSS range',
  parameters: { controls: { disable: true } },
  render: () => (
    <div
      className="kpzi-slider kpzi-slider--range"
      role="group"
      aria-labelledby="price-label"
      style={{ maxInlineSize: '420px' }}
    >
      <span className="kpzi-slider__label" id="price-label">
        Price
      </span>
      <span
        className="kpzi-slider__track"
        style={{ '--kpzi-slider-start': '20%', '--kpzi-slider-end': '80%' } as CSSProperties}
        ref={(track) => {
          if (track) enhanceRange(track);
        }}
      >
        <input
          className="kpzi-slider__input"
          type="range"
          name="price-start"
          aria-label="Minimum price"
          min="0"
          max="100"
          step="5"
          defaultValue="20"
        />
        <input
          className="kpzi-slider__input"
          type="range"
          name="price-end"
          aria-label="Maximum price"
          min="0"
          max="100"
          step="5"
          defaultValue="80"
        />
      </span>
    </div>
  ),
};

/** Both themes side by side. */
export const Themes: Story = {
  name: 'Light and dark',
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--kpzi-space-4)' }}>
      {(['light', 'dark'] as const).map((theme) => (
        <section
          key={theme}
          data-kpzi-theme={theme}
          style={{
            ...column,
            inlineSize: '320px',
            padding: 'var(--kpzi-space-6)',
            background: 'var(--kpzi-color-canvas)',
          }}
        >
          <kpzi-slider label="Volume" value={40} />
          <kpzi-slider label="Brightness" value={60} step={10} ticks />
          <kpzi-slider
            label="Price"
            label-start="Minimum price"
            label-end="Maximum price"
            range
            value-start={20}
            value-end={80}
          />
          <kpzi-slider label="Disabled" value={50} disabled />
        </section>
      ))}
    </div>
  ),
};

/** Right-to-left: the scale runs from the right; Arrow Left increases. */
export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar" style={column}>
      <kpzi-slider label="مستوى الصوت" value={30} />
      <kpzi-slider label="السطوع" value={60} step={10} ticks labeled />
      <kpzi-slider
        label="السعر"
        label-start="أدنى سعر"
        label-end="أعلى سعر"
        range
        value-start={20}
        value-end={70}
      />
    </div>
  ),
};
