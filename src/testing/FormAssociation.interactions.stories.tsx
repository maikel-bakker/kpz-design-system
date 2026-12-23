import { useState, type FormEvent } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';
import { KpziAutocomplete } from '../components/autocomplete/react';
import { KpziAutocompleteObject } from '../components/autocomplete/kpzi-autocomplete.object';
import { KpziButton } from '../components/button/react';
import { KpziButtonObject } from '../components/button/kpzi-button.object';
import { KpziCheckbox } from '../components/checkbox/react';
import { KpziCheckboxObject } from '../components/checkbox/kpzi-checkbox.object';
import { KpziCheckboxGroup } from '../components/checkbox-group/react';
import { KpziCheckboxGroupObject } from '../components/checkbox-group/kpzi-checkbox-group.object';
import { KpziDatePicker } from '../components/date-picker/react';
import { KpziDatePickerObject } from '../components/date-picker/kpzi-date-picker.object';
import { KpziDateRangePicker } from '../components/date-range-picker/react';
import { KpziDateRangePickerObject } from '../components/date-range-picker/kpzi-date-range-picker.object';
import { KpziIconButton } from '../components/icon-button/react';
import { KpziIconButtonObject } from '../components/icon-button/kpzi-icon-button.object';
import { KpziRadio, KpziRadioGroup } from '../components/radio/react';
import { KpziRadioGroupObject } from '../components/radio/kpzi-radio-group.object';
import { KpziSearch } from '../components/search/react';
import { KpziSearchObject } from '../components/search/kpzi-search.object';
import { KpziSegment, KpziSegmentedButton } from '../components/segmented-button/react';
import { KpziSegmentedButtonObject } from '../components/segmented-button/kpzi-segmented-button.object';
import { KpziSelect } from '../components/select/react';
import { KpziSelectObject } from '../components/select/kpzi-select.object';
import { KpziSlider } from '../components/slider/react';
import { KpziSliderObject } from '../components/slider/kpzi-slider.object';
import { KpziSwitch } from '../components/switch/react';
import { KpziSwitchObject } from '../components/switch/kpzi-switch.object';
import { KpziTextField } from '../components/text-field/react';
import { KpziTextFieldObject } from '../components/text-field/kpzi-text-field.object';
import { KpziTextarea } from '../components/textarea/react';
import { KpziTextareaObject } from '../components/textarea/kpzi-textarea.object';
import { KpziTimePicker } from '../components/time-picker/react';
import { KpziTimePickerObject } from '../components/time-picker/kpzi-time-picker.object';
import { inTheme } from './stories';

const meta: Meta = {
  title: 'Components/Form association/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
};
export default meta;
type Story = StoryObj;

function FormAssociationDemo() {
  const [form, setForm] = useState<string | undefined>('association-first');
  const [receipt, setReceipt] = useState('');
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const name = new FormData(form).get('name');
    setReceipt(
      typeof name === 'string' ? `${form.getAttribute('aria-label')} received ${name}.` : '',
    );
  };

  return (
    <div className="sb-column" style={{ alignItems: 'stretch' }}>
      <form id="association-first" aria-label="First form" onSubmit={submit} />
      <form id="association-second" aria-label="Second form" onSubmit={submit} />
      <div className="sb-row">
        <button className="kpzi-button" type="button" onClick={() => setForm('association-second')}>
          Change form
        </button>
        <button className="kpzi-button" type="button" onClick={() => setForm(undefined)}>
          Clear form
        </button>
        <KpziButton form={form} type="submit">
          Submit
        </KpziButton>
      </div>
      <output>{receipt}</output>
      <KpziIconButton form={form} label="Icon action" />
      <form aria-label="Ancestor form">
        <KpziTextField form={form} label="Name" name="name" value="Ada" />
      </form>
      <KpziTextarea form={form} label="Notes" name="notes" value="Hello" />
      <KpziSelect form={form} label="Country" name="country" value="nl">
        <option value="nl">Netherlands</option>
      </KpziSelect>
      <KpziAutocomplete form={form} label="City" name="city" value="ams">
        <option value="ams">Amsterdam</option>
      </KpziAutocomplete>
      <KpziCheckbox form={form} name="agree" checked>
        Agree
      </KpziCheckbox>
      <KpziCheckboxGroup form={form} label="Notifications" required>
        <KpziCheckbox>Events</KpziCheckbox>
      </KpziCheckboxGroup>
      <KpziSwitch form={form} name="news" checked>
        News
      </KpziSwitch>
      <KpziRadioGroup form={form} label="Size" name="size" value="m">
        <KpziRadio value="m">Medium</KpziRadio>
      </KpziRadioGroup>
      <KpziSlider form={form} label="Amount" name="amount" value={25} />
      <KpziSegmentedButton form={form} label="View" name="view" value="day">
        <KpziSegment value="day">Day</KpziSegment>
      </KpziSegmentedButton>
      <KpziSearch form={form} label="Search" name="query" value="test" />
      <KpziDatePicker form={form} label="Date" name="date" value="2026-12-21" />
      <KpziDateRangePicker
        form={form}
        label="Stay"
        name="stay"
        start="2026-12-21"
        end="2026-12-24"
      />
      <KpziTimePicker form={form} label="Time" name="time" value="09:15" hourCycle="h23" />
    </div>
  );
}

const formAssociation: Story = {
  render: () => <FormAssociationDemo />,
  play: async ({ canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    const submit = KpziButtonObject.get(canvasElement, 'Submit', options);
    const notifications = KpziCheckboxGroupObject.get(canvasElement, 'Notifications', options);
    const name = KpziTextFieldObject.get(canvasElement, 'Name', options);
    const components = [
      submit,
      KpziIconButtonObject.get(canvasElement, 'Icon action', options),
      name,
      KpziTextareaObject.get(canvasElement, 'Notes', options),
      KpziSelectObject.get(canvasElement, 'Country', options),
      KpziAutocompleteObject.get(canvasElement, 'City', options),
      KpziCheckboxObject.get(canvasElement, 'Agree', options),
      notifications,
      KpziSwitchObject.get(canvasElement, 'News', options),
      KpziRadioGroupObject.get(canvasElement, 'Size', options),
      KpziSliderObject.get(canvasElement, 'Amount', options),
      KpziSegmentedButtonObject.get(canvasElement, 'View', options),
      KpziSearchObject.get(canvasElement, 'Search', options),
      KpziDatePickerObject.get(canvasElement, 'Date', options),
      KpziDateRangePickerObject.get(canvasElement, 'Stay', options),
      KpziTimePickerObject.get(canvasElement, 'Time', options),
    ];
    const canvas = within(canvasElement);
    const first = canvas.getByRole<HTMLFormElement>('form', { name: 'First form' });
    const second = canvas.getByRole<HTMLFormElement>('form', { name: 'Second form' });
    const ancestor = canvas.getByRole<HTMLFormElement>('form', { name: 'Ancestor form' });

    await step(
      'External form receives field values and the checkbox group validation',
      async () => {
        for (const component of components) await expect(component.host.form).toBe(first);
        const data = new FormData(first);
        await expect(data.get('name')).toBe('Ada');
        await expect(data.get('city')).toBe('ams');
        await expect(data.get('stay-start')).toBe('2026-12-21');
        await expect(first.checkValidity()).toBe(false);
        await expect(second.checkValidity()).toBe(true);
      },
    );

    await step('Changing the form ID moves values and validation', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Change form' }));
      await waitFor(async () => {
        for (const component of components) await expect(component.host.form).toBe(second);
      });
      await expect(new FormData(first).has('name')).toBe(false);
      await expect(new FormData(second).get('name')).toBe('Ada');
      await expect(new FormData(ancestor).has('name')).toBe(false);
      await expect(first.checkValidity()).toBe(true);
      await expect(second.checkValidity()).toBe(false);
    });

    await step('Submitting reaches the new form with the external field value', async () => {
      await notifications.option('Events').click();
      await submit.click();
      await expect(canvas.getByRole('status')).toHaveTextContent('Second form received Ada.');
    });

    await step('Removing the form ID restores default form ownership', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Clear form' }));
      await waitFor(async () => {
        for (const component of components) {
          await expect(component.host.form).toBe(component === name ? ancestor : null);
          await expect(component.host).not.toHaveAttribute('form');
        }
      });
      await expect(new FormData(second).has('name')).toBe(false);
      await expect(new FormData(ancestor).get('name')).toBe('Ada');
      await expect(second.checkValidity()).toBe(true);
    });
  },
};

export const FormAssociationLight = inTheme('light', formAssociation);
export const FormAssociationDark = inTheme('dark', formAssociation);
