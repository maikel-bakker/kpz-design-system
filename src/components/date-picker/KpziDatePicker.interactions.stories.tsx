import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useRef, useState } from 'react';
import { expect, waitFor } from 'storybook/test';
import { inDirection, inTheme } from '../../testing';
import './index';
import type { KpziDatePickerJsxAttributes } from './jsx';
import type { KpziDatePicker } from './kpzi-date-picker';
import { KpziDatePickerObject } from './kpzi-date-picker.object';
import { KpziDatePicker as KpziDatePickerReact } from './react';

const meta: Meta = {
  title: 'Components/Date picker/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
};
export default meta;
type Story = StoryObj;

/** A day's accessible name, as the calendar writes it for `locale`. */
const dayName = (iso: string, locale = 'en-GB') =>
  new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${iso}T00:00:00Z`));

type PickerProps = Omit<KpziDatePickerJsxAttributes, 'ref'> & { label: string };

/** A date picker in a form, with the events it fired written out for the test to read. */
const Picker = (props: PickerProps) => {
  const ref = useRef<KpziDatePicker>(null);
  const [events, setEvents] = useState<string[]>([]);
  useEffect(() => {
    const picker = ref.current;
    if (!picker) return;
    const record = (event: Event) =>
      setEvents((list) => [...list, `${event.type}:${picker.value}`]);
    for (const type of ['change', 'toggle']) picker.addEventListener(type, record);
    return () => {
      for (const type of ['change', 'toggle']) picker.removeEventListener(type, record);
    };
  }, []);
  return (
    <form style={{ minBlockSize: 480 }} onSubmit={(event) => event.preventDefault()}>
      <kpzi-date-picker ref={ref} name="date" {...props} />
      <output data-testid="events">{events.join(' ')}</output>
    </form>
  );
};

const events = (canvas: HTMLElement) =>
  canvas.querySelector('[data-testid="events"]')?.textContent ?? '';

// ---- Field ----

const field: Story = {
  render: () => <Picker label="Due date" locale="en-GB" value="2026-12-21" />,
  play: async ({ canvasElement, userEvent, step }) => {
    const picker = await KpziDatePickerObject.find(canvasElement, 'Due date', { user: userEvent });
    await step('Shows the value in the locale’s short format', async () => {
      await expect(picker.text).toBe('21/12/2026');
      await expect(picker.helperText).toBe('Format: 31/12/2020');
      await expect(picker.toggleName).toBe('Choose date');
      await expect(picker.expanded).toBe('false');
    });
    await step('Submits the ISO date', async () => {
      const form = canvasElement.querySelector('form')!;
      await expect(new FormData(form).get('date')).toBe('2026-12-21');
    });
    await step('Typing a date in the locale’s order sets the value', async () => {
      await picker.type('5/12/2026');
      await expect(picker.value).toBe('2026-12-05');
      await picker.blur();
      await expect(picker.text).toBe('05/12/2026');
    });
    await step('ISO is accepted too', async () => {
      await picker.type('2026-11-03');
      await expect(picker.value).toBe('2026-11-03');
    });
    await step(
      'Text that is not a date empties the value and fails validity, unshown',
      async () => {
        await picker.type('31/02/2026');
        await picker.blur();
        await expect(picker.value).toBe('');
        await expect(picker.text).toBe('31/02/2026');
        await expect(picker.isValid).toBe(false);
        await expect(picker.isInvalidShown).toBe(false);
      },
    );
    await step('Form reset restores the initial date', async () => {
      canvasElement.querySelector('form')!.reset();
      await waitFor(() => expect(picker.value).toBe('2026-12-21'));
      await expect(picker.text).toBe('21/12/2026');
    });
  },
};
export const FieldLight = inTheme('light', field);
export const FieldDark = inTheme('dark', field);

const usOrder: Story = {
  render: () => <Picker label="Start date" locale="en-US" />,
  play: async ({ canvasElement, userEvent }) => {
    const picker = await KpziDatePickerObject.find(canvasElement, 'Start date', {
      user: userEvent,
    });
    await expect(picker.helperText).toBe('Format: 12/31/20');
    await picker.type('12/5/2026');
    await expect(picker.value).toBe('2026-12-05');
  },
};
export const MonthFirstLocaleLight = inTheme('light', usOrder);
export const MonthFirstLocaleDark = inTheme('dark', usOrder);

// ---- Docked calendar ----

const docked: Story = {
  render: () => <Picker label="Due date" locale="en-GB" value="2026-12-21" />,
  play: async ({ canvasElement, userEvent, step }) => {
    const picker = await KpziDatePickerObject.find(canvasElement, 'Due date', { user: userEvent });
    await step('The button opens the calendar on the chosen date', async () => {
      await picker.open();
      await expect(picker.isOpen).toBe(true);
      await expect(picker.isModal).toBe(false);
      await expect(picker.expanded).toBe('true');
      await expect(picker.monthHeading).toBe('December 2026');
      await expect(picker.focusedDay).toBe(dayName('2026-12-21'));
      await expect(picker.selectedDay).toBe(dayName('2026-12-21'));
    });
    await step('The grid has one Tab stop, and the week starts on Monday in en-GB', async () => {
      await expect(picker.tabStops).toEqual([dayName('2026-12-21')]);
      await expect(picker.weekdayNames[0]).toBe('Monday');
    });
    await step('Uses the calendar tokens', async () => {
      await expect(picker.calendarBackground).toBe(picker.expectedCalendarBackground);
      await expect(picker.selectedDayBackground).toBe(picker.expectedSelectedDayBackground);
    });
    await step('Next and previous change the month', async () => {
      await picker.clickNext();
      await expect(picker.monthHeading).toBe('January 2027');
      await picker.clickPrevious();
      await expect(picker.monthHeading).toBe('December 2026');
    });
    await step('A click chooses the day, closes and returns focus to the button', async () => {
      await picker.clickDay(dayName('2026-12-24'));
      await expect(picker.value).toBe('2026-12-24');
      await expect(picker.text).toBe('24/12/2026');
      await waitFor(() => expect(picker.isOpen).toBe(false));
      await expect(picker.expanded).toBe('false');
      await expect(picker.toggleHasFocus).toBe(true);
      await expect(events(canvasElement)).toBe(
        'toggle:2026-12-21 change:2026-12-24 toggle:2026-12-24',
      );
    });
    await step('Escape closes without choosing', async () => {
      await picker.open();
      await picker.press('{ArrowRight}');
      await picker.press('{Escape}');
      await waitFor(() => expect(picker.isOpen).toBe(false));
      await expect(picker.value).toBe('2026-12-24');
      await expect(picker.toggleHasFocus).toBe(true);
    });
    await step('Pressing the button again closes it', async () => {
      await picker.open();
      await picker.open();
      await waitFor(() => expect(picker.isOpen).toBe(false));
    });
  },
};
export const DockedLight = inTheme('light', docked);
export const DockedDark = inTheme('dark', docked);

// ---- Keyboard, in both directions ----

const keyboard = (rtl: boolean): Story => ({
  render: () => (
    <div dir={rtl ? 'rtl' : undefined}>
      <Picker label="Due date" locale="en-GB" value="2026-12-21" />
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const picker = await KpziDatePickerObject.find(canvasElement, 'Due date', { user: userEvent });
    // "Forward" is the next day: Right Arrow left-to-right, Left Arrow right-to-left.
    const forward = rtl ? '{ArrowLeft}' : '{ArrowRight}';
    const back = rtl ? '{ArrowRight}' : '{ArrowLeft}';
    await step('Alt+Down Arrow in the field opens the calendar', async () => {
      picker.input.focus();
      await picker.press('{Alt>}{ArrowDown}{/Alt}');
      await expect(picker.isOpen).toBe(true);
      await expect(picker.focusedDay).toBe(dayName('2026-12-21'));
    });
    await step('Arrows move by day in reading direction and by week', async () => {
      await picker.press(forward);
      await expect(picker.focusedDay).toBe(dayName('2026-12-22'));
      await picker.press(back);
      await picker.press(back);
      await expect(picker.focusedDay).toBe(dayName('2026-12-20'));
      await picker.press('{ArrowDown}');
      await expect(picker.focusedDay).toBe(dayName('2026-12-27'));
      await picker.press('{ArrowUp}');
      await picker.press('{ArrowUp}');
      await expect(picker.focusedDay).toBe(dayName('2026-12-13'));
      await expect(picker.tabStops).toEqual([dayName('2026-12-13')]);
    });
    await step('Home and End go to the start and end of the week', async () => {
      await picker.press('{Home}');
      await expect(picker.focusedDay).toBe(dayName('2026-12-07'));
      await picker.press('{End}');
      await expect(picker.focusedDay).toBe(dayName('2026-12-13'));
    });
    await step('Page Down and Page Up move by month, with Shift by year', async () => {
      await picker.press('{PageDown}');
      await expect(picker.focusedDay).toBe(dayName('2027-01-13'));
      await expect(picker.monthHeading).toBe('January 2027');
      await picker.press('{Shift>}{PageUp}{/Shift}');
      await expect(picker.focusedDay).toBe(dayName('2026-01-13'));
      await expect(picker.monthHeading).toBe('January 2026');
    });
    await step('Moving past the month shows the next month', async () => {
      await picker.press('{End}');
      await picker.press('{ArrowDown}');
      await picker.press('{ArrowDown}');
      await picker.press('{ArrowDown}');
      await expect(picker.focusedDay).toBe(dayName('2026-02-08'));
      await expect(picker.monthHeading).toBe('February 2026');
    });
    await step('Enter chooses the focused day', async () => {
      await picker.press('{Enter}');
      await expect(picker.value).toBe('2026-02-08');
      await waitFor(() => expect(picker.isOpen).toBe(false));
      await expect(picker.toggleHasFocus).toBe(true);
    });
    if (rtl) {
      await step('Right-to-left, the week runs from the right', async () => {
        await picker.open();
        const monday = dayName('2026-02-02');
        const sunday = dayName('2026-02-08');
        await expect(picker.dayInlineOffset(monday)).toBeLessThan(picker.dayInlineOffset(sunday));
        await picker.press('{Escape}');
      });
    }
  },
});
export const KeyboardLight = inTheme('light', keyboard(false));
export const KeyboardDark = inTheme('dark', keyboard(false));
export const KeyboardRtlLight = inTheme('light', inDirection('rtl', keyboard(true)));
export const KeyboardRtlDark = inTheme('dark', inDirection('rtl', keyboard(true)));

// ---- Limits ----

const limits: Story = {
  render: () => (
    <Picker
      label="Delivery date"
      locale="en-GB"
      value="2026-12-16"
      min="2026-12-10"
      max="2026-12-24"
      disable-weekends
    />
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const picker = await KpziDatePickerObject.find(canvasElement, 'Delivery date', {
      user: userEvent,
    });
    await picker.open();
    await step('Days outside min and max, and weekends, are disabled', async () => {
      await expect(picker.isDayDisabled(dayName('2026-12-09'))).toBe(true);
      await expect(picker.isDayDisabled(dayName('2026-12-25'))).toBe(true);
      await expect(picker.isDayDisabled(dayName('2026-12-19'))).toBe(true);
      await expect(picker.isDayDisabled(dayName('2026-12-18'))).toBe(false);
    });
    await step('Focus can rest on a disabled day, but Enter does not choose it', async () => {
      await picker.press('{End}');
      await expect(picker.focusedDay).toBe(dayName('2026-12-20'));
      await picker.press('{Enter}');
      await expect(picker.value).toBe('2026-12-16');
      await expect(picker.isOpen).toBe(true);
      await picker.press('{Escape}');
    });
    await step('A typed date outside the limits fails validity', async () => {
      await picker.type('26/12/2026');
      await expect(picker.value).toBe('2026-12-26');
      await expect(picker.isValid).toBe(false);
    });
  },
};
export const LimitsLight = inTheme('light', limits);
export const LimitsDark = inTheme('dark', limits);

// ---- Modal ----

const modal: Story = {
  render: () => <Picker label="Due date" locale="en-GB" value="2026-12-21" modal />,
  play: async ({ canvasElement, userEvent, step }) => {
    const picker = await KpziDatePickerObject.find(canvasElement, 'Due date', { user: userEvent });
    await step('Opens in a modal dialog with the calendar in it', async () => {
      await picker.open();
      await expect(picker.isModal).toBe(true);
      await expect(picker.focusedDay).toBe(dayName('2026-12-21'));
    });
    await step('A click marks the day; Cancel keeps the old value', async () => {
      await picker.clickDay(dayName('2026-12-23'));
      await expect(picker.selectedDay).toBe(dayName('2026-12-23'));
      await expect(picker.value).toBe('2026-12-21');
      await picker.clickDialogButton('Cancel');
      await waitFor(() => expect(picker.isOpen).toBe(false));
      await expect(picker.value).toBe('2026-12-21');
      await expect(picker.toggleHasFocus).toBe(true);
    });
    await step('OK commits the marked day', async () => {
      await picker.open();
      await picker.press('{ArrowRight}');
      await picker.press('{Enter}');
      await picker.clickDialogButton('OK');
      await waitFor(() => expect(picker.isOpen).toBe(false));
      await expect(picker.value).toBe('2026-12-22');
    });
  },
};
export const ModalLight = inTheme('light', modal);
export const ModalDark = inTheme('dark', modal);

// ---- Translated labels and week start ----

const translated: Story = {
  render: () => (
    <Picker
      label="Fecha"
      locale="es-ES"
      value="2026-12-21"
      helper="Formato: 31/12/2020"
      choose-label="Elegir fecha"
      previous-month-label="Mes anterior"
      next-month-label="Mes siguiente"
    />
  ),
  play: async ({ canvasElement, userEvent }) => {
    const picker = await KpziDatePickerObject.find(canvasElement, 'Fecha', { user: userEvent });
    await expect(picker.toggleName).toBe('Elegir fecha');
    await expect(picker.helperText).toBe('Formato: 31/12/2020');
    await picker.open();
    await expect(picker.focusedDay).toBe(dayName('2026-12-21', 'es-ES'));
    await expect(picker.weekdayNames[0]).toBe('lunes');
    await picker.press('{Escape}');
  },
};
export const TranslatedLight = inTheme('light', translated);
export const TranslatedDark = inTheme('dark', translated);

const sundayFirst: Story = {
  render: () => <Picker label="Start date" locale="en-US" value="2026-12-21" />,
  play: async ({ canvasElement, userEvent }) => {
    const picker = await KpziDatePickerObject.find(canvasElement, 'Start date', {
      user: userEvent,
    });
    await picker.open();
    await expect(picker.weekdayNames[0]).toBe('Sunday');
    await picker.press('{Home}');
    await expect(picker.focusedDay).toBe(dayName('2026-12-20', 'en-US'));
    await picker.press('{Escape}');
  },
};
export const SundayFirstLight = inTheme('light', sundayFirst);
export const SundayFirstDark = inTheme('dark', sundayFirst);

// ---- First day of the week, overriding the locale ----

const firstDayOverride: Story = {
  render: () => (
    <Picker label="Start date" locale="en-US" value="2026-12-23" first-day-of-week={1} />
  ),
  play: async ({ canvasElement, userEvent }) => {
    const picker = await KpziDatePickerObject.find(canvasElement, 'Start date', {
      user: userEvent,
    });
    await picker.open();
    // en-US starts on Sunday; first-day-of-week="1" starts the week on Monday instead.
    await expect(picker.weekdayNames[0]).toBe('Monday');
    await picker.press('{Home}');
    await expect(picker.focusedDay).toBe(dayName('2026-12-21', 'en-US'));
    await picker.press('{End}');
    await expect(picker.focusedDay).toBe(dayName('2026-12-27', 'en-US'));
    await picker.press('{Escape}');
  },
};
export const FirstDayOverrideLight = inTheme('light', firstDayOverride);
export const FirstDayOverrideDark = inTheme('dark', firstDayOverride);

// ---- Other unavailable dates, through the React adapter ----

const HOLIDAYS = new Set(['2026-12-25', '2026-12-26']);

const disabledDates: Story = {
  render: () => (
    <form style={{ minBlockSize: 480 }} onSubmit={(event) => event.preventDefault()}>
      <KpziDatePickerReact
        label="Delivery date"
        locale="en-GB"
        value="2026-12-23"
        isDateDisabled={(date) => HOLIDAYS.has(date)}
      />
    </form>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const picker = await KpziDatePickerObject.find(canvasElement, 'Delivery date', {
      user: userEvent,
    });
    await picker.open();
    await step('The callback marks its dates unavailable', async () => {
      await expect(picker.isDayDisabled(dayName('2026-12-25'))).toBe(true);
      await expect(picker.isDayDisabled(dayName('2026-12-26'))).toBe(true);
      await expect(picker.isDayDisabled(dayName('2026-12-24'))).toBe(false);
    });
    await step('Enter on an unavailable day does not choose it', async () => {
      await picker.press('{ArrowRight}{ArrowRight}');
      await expect(picker.focusedDay).toBe(dayName('2026-12-25'));
      await picker.press('{Enter}');
      await expect(picker.value).toBe('2026-12-23');
      await picker.press('{Escape}');
    });
    await step('A typed unavailable date fails validity', async () => {
      await picker.type('26/12/2026');
      await expect(picker.value).toBe('2026-12-26');
      await expect(picker.isValid).toBe(false);
      await picker.type('24/12/2026');
      await expect(picker.isValid).toBe(true);
    });
  },
};
export const DisabledDatesLight = inTheme('light', disabledDates);
export const DisabledDatesDark = inTheme('dark', disabledDates);
