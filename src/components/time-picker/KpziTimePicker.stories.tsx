import type { Meta, StoryObj } from '@storybook/react-vite';
import './index';
import type {} from './jsx';

const meta: Meta = {
  title: 'Components/Time picker',
  parameters: {
    docs: {
      description: {
        component:
          'Choose a timezone-free time of day using typed fields or a keyboard-complete clock dial.',
      },
    },
  },
};
export default meta;
type Story = StoryObj;
export const Playground: Story = {
  render: () => (
    <kpzi-time-picker
      label="Start time"
      value="09:15"
      helper="Appointments use local time."
      name="start"
    />
  ),
};
export const Dial: Story = {
  render: () => <kpzi-time-picker label="Alarm" value="07:30" mode="dial" hour-cycle="h12" />,
};
export const Dial24Hour: Story = {
  name: '24-hour dial',
  render: () => (
    <kpzi-time-picker label="Alarm" value="13:05" mode="dial" hour-cycle="h23" open lang="en-GB" />
  ),
};
export const RangeAndStep: Story = {
  render: () => (
    <kpzi-time-picker label="Opening time" value="09:00" min="08:00" max="18:00" step={900} />
  ),
};
export const Seconds: Story = {
  render: () => (
    <kpzi-time-picker
      label="Start time"
      value="09:15:30"
      step={30}
      hour-cycle="h23"
      lang="en-GB"
      open
    />
  ),
};
export const Error: Story = {
  render: () => (
    <kpzi-time-picker label="Required time" required error="Choose a time before continuing." />
  ),
};
export const HtmlCss: Story = {
  name: 'HTML/CSS',
  parameters: { controls: { disable: true } },
  render: () => (
    <label className="kpzi-text-field kpzi-time-picker">
      <span className="kpzi-text-field__label">Start time</span>
      <span className="kpzi-text-field__control">
        <input
          className="kpzi-text-field__input kpzi-time-picker__input"
          type="time"
          name="start"
          defaultValue="09:15"
        />
      </span>
    </label>
  ),
};
export const Themes: Story = {
  name: 'Light and dark',
  parameters: { controls: { disable: true }, layout: 'padded' },
  render: () => (
    <div className="sb-row">
      {(['light', 'dark'] as const).map((theme) => (
        <section
          key={theme}
          data-kpzi-theme={theme}
          className="sb-column"
          style={{ padding: 'var(--kpzi-space-6)', background: 'var(--kpzi-color-canvas)' }}
        >
          <kpzi-time-picker label={`${theme} time`} value="09:15" mode="dial" />
        </section>
      ))}
    </div>
  ),
};
export const Rtl: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <kpzi-time-picker label="وقت البدء" value="09:15" mode="dial" />
    </div>
  ),
};
