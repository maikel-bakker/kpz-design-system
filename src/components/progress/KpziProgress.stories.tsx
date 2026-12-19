import type { Meta, StoryObj } from '@storybook/react-vite';
import './index';
import type {} from './jsx';
import type { KpziProgressShape, KpziProgressSize } from './kpzi-progress';

interface ProgressArgs {
  value: number | null;
  max: number;
  shape: KpziProgressShape;
  size: KpziProgressSize;
  label: string;
  valueText: string;
}

const meta: Meta<ProgressArgs> = {
  title: 'Components/Progress',
  parameters: {
    docs: {
      description: {
        component:
          '`<kpzi-progress>` shows determinate or indeterminate work in a linear or circular shape, using a native progressbar for semantics.',
      },
    },
  },
  argTypes: {
    value: { control: 'number', description: 'Omit or set null for indeterminate progress.' },
    max: { control: 'number' },
    shape: { control: 'inline-radio', options: ['linear', 'circular'] },
    size: { control: 'inline-radio', options: ['md', 'sm'] },
    label: { control: 'text', description: 'Accessible name.' },
    valueText: { control: 'text', name: 'value-text' },
  },
  args: {
    value: 40,
    max: 100,
    shape: 'linear',
    size: 'md',
    label: 'Uploading report.pdf',
    valueText: '',
  },
};

export default meta;
type Story = StoryObj<ProgressArgs>;

export const Playground: Story = {
  render: ({ value, max, shape, size, label, valueText }) => (
    <kpzi-progress
      value={value}
      max={max}
      shape={shape}
      size={size}
      label={label}
      value-text={valueText}
    />
  ),
};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column" style={{ width: 'min(100%, 30rem)' }}>
      <kpzi-progress value={0} max={100} label="Starting upload" />
      <kpzi-progress value={40} max={100} label="Uploading report.pdf" value-text="40 percent" />
      <kpzi-progress value={100} max={100} label="Upload complete" />
      <kpzi-progress label="Loading results" />
      <div className="sb-row">
        <kpzi-progress shape="circular" size="sm" value={40} max={100} label="Saving" />
        <kpzi-progress shape="circular" label="Loading" />
      </div>
    </div>
  ),
};

export const HtmlCss: Story = {
  name: 'HTML/CSS',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column" style={{ width: 'min(100%, 30rem)' }}>
      <progress className="kpzi-progress" value="40" max="100" aria-label="Uploading report.pdf" />
      <progress className="kpzi-progress" aria-label="Loading results" />
      <progress
        className="kpzi-progress kpzi-progress--circular kpzi-progress--sm"
        value="40"
        max="100"
        aria-label="Saving"
        style={{ '--kpzi-progress-value': 0.4 } as React.CSSProperties}
      />
    </div>
  ),
};

export const RightToLeft: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div dir="rtl" style={{ width: 'min(100%, 30rem)' }}>
      <kpzi-progress value={40} max={100} label="رفع التقرير" />
    </div>
  ),
};

export const Themes: Story = {
  parameters: { controls: { disable: true }, layout: 'padded' },
  render: () => (
    <div className="sb-row" style={{ alignItems: 'center' }}>
      {(['light', 'dark'] as const).map((theme) => (
        <section
          key={theme}
          data-kpzi-theme={theme}
          className="sb-column"
          style={{ padding: 'var(--kpzi-space-6)', background: 'var(--kpzi-color-canvas)' }}
        >
          <kpzi-progress value={40} max={100} label={`${theme} upload`} />
          <kpzi-progress shape="circular" size="sm" value={40} max={100} label={`${theme} save`} />
        </section>
      ))}
    </div>
  ),
};
