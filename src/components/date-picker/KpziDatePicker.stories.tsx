import type { Meta, StoryObj } from '@storybook/react-vite';
import './index';
import type {} from './jsx';
import '../icon';
import '../../icons/calendar-today';
import '../../icons/chevron-backward';
import '../../icons/chevron-forward';
const meta: Meta = {
  title: 'Components/Date picker',
  parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj;
export const Playground: Story = {
  render: () => (
    <div style={{ minBlockSize: 440 }}>
      <kpzi-date-picker label="Delivery date" />
    </div>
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
      helper="Weekdays in December, except the 24th to 26th"
      isDateDisabled={(date) => date >= '2026-12-24' && date <= '2026-12-26'}
    />
  ),
};
export const WeekStartsOnMonday: Story = {
  render: () => (
    <kpzi-date-picker label="Start date" locale="en-US" value="2026-12-21" first-day-of-week={1} />
  ),
};
export const Modal: Story = {
  render: () => <kpzi-date-picker label="Modal date" value="2026-12-21" modal />,
};
export const ArabicRTL: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <kpzi-date-picker
        label="تاريخ التسليم"
        value="2026-12-21"
        helper="اكتب التاريخ بالأرقام"
        choose-label="اختر التاريخ"
        previous-month-label="الشهر السابق"
        next-month-label="الشهر التالي"
      />
    </div>
  ),
};
const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/** The HTML/CSS layer: the text field with the calendar button, and a calendar, as plain HTML. */
export const HtmlCss: Story = {
  name: 'HTML/CSS',
  render: () => (
    <div className="sb-column" style={{ alignItems: 'start' }}>
      <div className="kpzi-text-field kpzi-date-picker">
        <label className="kpzi-text-field__label" htmlFor="sb-date-html">
          Due date
        </label>
        <div className="kpzi-text-field__control">
          <input
            className="kpzi-text-field__input kpzi-date-picker__input"
            id="sb-date-html"
            defaultValue="21/12/2026"
            aria-describedby="sb-date-html-help"
          />
          <button
            type="button"
            className="kpzi-icon-button kpzi-date-picker__toggle"
            aria-label="Choose date"
            aria-haspopup="dialog"
            aria-expanded="true"
          >
            <kpzi-icon name="calendar-today" />
          </button>
        </div>
        <div className="kpzi-text-field__helper" id="sb-date-html-help">
          Format: 31/12/2020
        </div>
      </div>
      <div className="kpzi-calendar" role="dialog" aria-labelledby="sb-month">
        <div className="kpzi-calendar__header">
          <button type="button" className="kpzi-icon-button" aria-label="Previous month">
            <kpzi-icon name="chevron-backward" />
          </button>
          <h2 className="kpzi-calendar__heading" id="sb-month">
            December 2026
          </h2>
          <button type="button" className="kpzi-icon-button" aria-label="Next month">
            <kpzi-icon name="chevron-forward" />
          </button>
        </div>
        <table className="kpzi-calendar__grid" role="grid" aria-labelledby="sb-month">
          <thead>
            <tr>
              {WEEKDAYS.map((day) => (
                <th key={day} className="kpzi-calendar__weekday" scope="col" abbr={day}>
                  {day[0]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[0, 1, 2, 3, 4].map((week) => (
              <tr key={week}>
                {[0, 1, 2, 3, 4, 5, 6].map((i) => {
                  // December 2026 starts on a Tuesday, the second column.
                  const date = week * 7 + i;
                  if (date < 1 || date > 31) return <td key={i} />;
                  return (
                    <td key={i} role="gridcell" aria-selected={date === 21}>
                      <button
                        type="button"
                        className="kpzi-calendar__day"
                        tabIndex={date === 21 ? 0 : -1}
                        aria-label={`${WEEKDAYS[i]} ${date} December 2026`}
                      >
                        {date}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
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
          <kpzi-date-picker label={`Due date (${theme})`} locale="en-GB" value="2026-12-21" />
        </section>
      ))}
    </div>
  ),
};
