import type { Meta, StoryObj } from '@storybook/react-vite';
import './index';
import type {} from './jsx';
const meta: Meta = { title: 'Components/Date picker', parameters: { layout: 'padded' } };
export default meta;
type Story = StoryObj;
export const Playground: Story = {
  render: () => (
    <kpzi-date-picker label="Delivery date" helper="Use the format shown for your locale." />
  ),
};
export const WithValue: Story = {
  render: () => <kpzi-date-picker label="Delivery date" value="2026-12-21" />,
};
export const MinMaxAndDisabledDays: Story = {
  render: () => (
    <kpzi-date-picker
      label="Appointment"
      value="2026-12-21"
      min="2026-12-01"
      max="2026-12-31"
      disable-weekends
    />
  ),
};
export const Modal: Story = {
  render: () => <kpzi-date-picker label="Modal date" value="2026-12-21" modal />,
};
export const ArabicRTL: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <kpzi-date-picker label="تاريخ التسليم" value="2026-12-21" />
    </div>
  ),
};
export const HtmlCss: Story = {
  name: 'HTML/CSS',
  render: () => (
    <label className="kpzi-date-picker">
      <span className="kpzi-date-picker__label-text">Native date</span>
      <div className="kpzi-date-picker__control">
        <input className="kpzi-date-picker__input" type="date" />
      </div>
    </label>
  ),
};
export const Themes: Story = {
  render: () => (
    <div className="sb-row">
      {(['light', 'dark'] as const).map((theme) => (
        <section
          key={theme}
          data-kpzi-theme={theme}
          className="sb-column"
          style={{
            background: 'var(--kpzi-color-canvas)',
            color: 'var(--kpzi-color-text)',
            padding: 'var(--kpzi-space-4)',
          }}
        >
          <kpzi-date-picker label={`${theme} date`} value="2026-12-21" />
        </section>
      ))}
    </div>
  ),
};
