import type { Meta, StoryObj } from '@storybook/react-vite';
import './index';
import type {} from './jsx';
import '../icon';
import '../../icons/calendar-today';
import '../../icons/chevron-backward';
import '../../icons/chevron-forward';

const meta: Meta = { title: 'Components/Date range picker', parameters: { layout: 'padded' } };
export default meta;
type Story = StoryObj;

export const Playground: Story = {
  render: () => <kpzi-date-range-picker label="Stay" name="stay" />,
};
export const FullRange: Story = {
  render: () => (
    <kpzi-date-range-picker label="Stay" start="2026-12-21" end="2026-12-24" name="stay" />
  ),
};
export const Constraints: Story = {
  render: () => (
    <kpzi-date-range-picker
      label="Report period"
      min="2026-12-01"
      max="2026-12-31"
      disable-weekends
    />
  ),
};
export const Modal: Story = {
  render: () => <kpzi-date-range-picker label="Stay" modal name="stay" />,
};
export const ArabicRTL: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <kpzi-date-range-picker
        label="الإقامة"
        start-label="تاريخ البدء"
        end-label="تاريخ الانتهاء"
        choose-label="اختيار التواريخ"
        previous-month-label="الشهر السابق"
        next-month-label="الشهر التالي"
        cancel-label="إلغاء"
        confirm-label="تأكيد"
        helper="التنسيق: 31‏/12‏/2020"
        start-date-label="تاريخ البدء"
        end-date-label="تاريخ الانتهاء"
        in-range-label="ضمن النطاق"
        name="stay"
        start="2026-12-21"
        end="2026-12-24"
      />
    </div>
  ),
};
export const ForcedColors: Story = {
  render: () => (
    <div style={{ forcedColorAdjust: 'auto' }}>
      <kpzi-date-range-picker label="Stay" name="stay" start="2026-12-21" end="2026-12-24" />
    </div>
  ),
};
export const HtmlCss: Story = {
  name: 'HTML/CSS',
  render: () => (
    <fieldset className="kpzi-date-range-picker">
      <legend className="kpzi-date-range-picker__legend">Stay</legend>
      <label className="kpzi-text-field__label">
        Start date
        <input className="kpzi-text-field__input" type="date" name="stay-start" />
      </label>
      <label className="kpzi-text-field__label">
        End date
        <input className="kpzi-text-field__input" type="date" name="stay-end" />
      </label>
    </fieldset>
  ),
};
export const Light: Story = {
  render: () => (
    <section
      data-kpzi-theme="light"
      style={{
        padding: 'var(--kpzi-space-4)',
        colorScheme: 'light',
        background: 'var(--kpzi-color-canvas)',
        color: 'var(--kpzi-color-text)',
      }}
    >
      <kpzi-date-range-picker
        label="Stay (light)"
        name="stay"
        start="2026-12-21"
        end="2026-12-24"
      />
    </section>
  ),
};
export const Dark: Story = {
  render: () => (
    <section
      data-kpzi-theme="dark"
      style={{
        padding: 'var(--kpzi-space-4)',
        colorScheme: 'dark',
        background: 'var(--kpzi-color-canvas)',
        color: 'var(--kpzi-color-text)',
      }}
    >
      <kpzi-date-range-picker label="Stay (dark)" name="stay" start="2026-12-21" end="2026-12-24" />
    </section>
  ),
};
