import type { FormEvent, ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { KpziAutocomplete } from '../components/autocomplete/react';
import { KpziAutocompleteObject } from '../components/autocomplete/kpzi-autocomplete.object';
import { KpziButton } from '../components/button/react';
import { KpziCheckbox } from '../components/checkbox/react';
import { KpziCheckboxObject } from '../components/checkbox/kpzi-checkbox.object';
import { KpziCheckboxGroup } from '../components/checkbox-group/react';
import { KpziCheckboxGroupObject } from '../components/checkbox-group/kpzi-checkbox-group.object';
import { KpziDatePicker } from '../components/date-picker/react';
import { KpziDatePickerObject } from '../components/date-picker/kpzi-date-picker.object';
import { KpziDateRangePicker } from '../components/date-range-picker/react';
import { KpziDateRangePickerObject } from '../components/date-range-picker/kpzi-date-range-picker.object';
import { KpziRadio, KpziRadioGroup } from '../components/radio/react';
import { KpziRadioObject } from '../components/radio/kpzi-radio.object';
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

/** Behaviour every form control shares: external labels (#86) and Enter to submit (#87). */

interface FormArgs {
  onSubmit: (form: string) => void;
}

const meta: Meta<FormArgs> = {
  title: 'Components/Form labels and Enter/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
  args: { onSubmit: fn() },
};
export default meta;
type Story = StoryObj<FormArgs>;

// ---- External labels ----

const Labelled = ({ id, name, children }: { id: string; name: string; children: ReactNode }) => (
  <div>
    <label htmlFor={id}>{name}</label>
    {children}
  </div>
);

const externalLabels: Story = {
  render: () => (
    <div className="sb-column" style={{ alignItems: 'stretch' }}>
      <Labelled id="l-checkbox" name="Terms">
        <KpziCheckbox id="l-checkbox" />
      </Labelled>
      <Labelled id="l-switch" name="Bluetooth">
        <KpziSwitch id="l-switch" />
      </Labelled>
      <Labelled id="l-text" name="Full name">
        <KpziTextField id="l-text" />
      </Labelled>
      <Labelled id="l-textarea" name="Notes">
        <KpziTextarea id="l-textarea" />
      </Labelled>
      <Labelled id="l-select" name="Country">
        <KpziSelect id="l-select">
          <option value="nl">Netherlands</option>
        </KpziSelect>
      </Labelled>
      <Labelled id="l-slider" name="Volume">
        <KpziSlider id="l-slider" />
      </Labelled>
      <Labelled id="l-search" name="Find a place">
        <KpziSearch id="l-search" />
      </Labelled>
      <Labelled id="l-autocomplete" name="City">
        <KpziAutocomplete id="l-autocomplete">
          <option value="ams">Amsterdam</option>
        </KpziAutocomplete>
      </Labelled>
      <Labelled id="l-date" name="Birthday">
        <KpziDatePicker id="l-date" />
      </Labelled>
      <Labelled id="l-range" name="Stay">
        <KpziDateRangePicker id="l-range" />
      </Labelled>
      <Labelled id="l-time" name="Pick-up time">
        <KpziTimePicker id="l-time" />
      </Labelled>
      <Labelled id="l-checkboxes" name="Notifications">
        <KpziCheckboxGroup id="l-checkboxes">
          <KpziCheckbox>Events</KpziCheckbox>
        </KpziCheckboxGroup>
      </Labelled>
      <Labelled id="l-radios" name="Size">
        <KpziRadioGroup id="l-radios">
          <KpziRadio value="s">Small</KpziRadio>
          <KpziRadio value="m">Medium</KpziRadio>
        </KpziRadioGroup>
      </Labelled>
      <Labelled id="l-segments" name="View">
        <KpziSegmentedButton id="l-segments">
          <KpziSegment value="day">Day</KpziSegment>
        </KpziSegmentedButton>
      </Labelled>
    </div>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    // user-event does not pass a label's click on to a custom element, so clicks are tested with a
    // real mouse in src/core/external-label.test.ts.
    await step('The label names the control, and focus lands on it', async () => {
      const controls = [
        await waitFor(() => KpziCheckboxObject.get(canvasElement, 'Terms', options)),
        KpziSwitchObject.get(canvasElement, 'Bluetooth', options),
        KpziTextFieldObject.get(canvasElement, 'Full name', options),
        KpziTextareaObject.get(canvasElement, 'Notes', options),
        KpziSelectObject.get(canvasElement, 'Country', options),
        KpziSliderObject.get(canvasElement, 'Volume', options),
        KpziSearchObject.get(canvasElement, 'Find a place', options),
        KpziAutocompleteObject.get(canvasElement, 'City', options),
        KpziDatePickerObject.get(canvasElement, 'Birthday', options),
        KpziDateRangePickerObject.get(canvasElement, 'Stay', options),
        KpziTimePickerObject.get(canvasElement, 'Pick-up time', options),
        KpziCheckboxGroupObject.get(canvasElement, 'Notifications', options),
        KpziRadioGroupObject.get(canvasElement, 'Size', options),
        KpziSegmentedButtonObject.get(canvasElement, 'View', options),
      ];
      for (const control of controls) {
        control.host.focus();
        await expect(control.containsFocus).toBe(true);
      }
    });
  },
};

export const ExternalLabelsLight = inTheme('light', externalLabels);
export const ExternalLabelsDark = inTheme('dark', externalLabels);

// ---- Enter ----

const enter: Story = {
  render: ({ onSubmit }) => {
    const submit = (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      onSubmit(event.currentTarget.getAttribute('aria-label') ?? '');
    };
    return (
      <div className="sb-column" style={{ alignItems: 'stretch' }}>
        <form aria-label="Booking" onSubmit={submit}>
          <KpziCheckbox>Breakfast</KpziCheckbox>
          <KpziSwitch>Late arrival</KpziSwitch>
          <KpziRadioGroup label="Room">
            <KpziRadio value="single">Single</KpziRadio>
          </KpziRadioGroup>
          <KpziCheckboxGroup label="Extras" selectAll>
            <KpziCheckbox>Parking</KpziCheckbox>
          </KpziCheckboxGroup>
          <KpziSearch label="Hotel" />
          <KpziAutocomplete label="City" freeText>
            <option value="ams">Amsterdam</option>
          </KpziAutocomplete>
          <KpziDatePicker label="Arrival" />
          <KpziDateRangePicker label="Stay" />
          <KpziTimePicker label="Time" />
          <KpziTextarea label="Notes" />
          <KpziSelect label="Country">
            <option value="nl">Netherlands</option>
          </KpziSelect>
          <KpziButton type="submit">Book</KpziButton>
        </form>
        <form aria-label="Disabled" onSubmit={submit}>
          <KpziCheckbox>Disabled button</KpziCheckbox>
          <KpziButton type="submit" disabled>
            Send
          </KpziButton>
        </form>
        <form aria-label="Loading" onSubmit={submit}>
          <KpziSwitch>Loading button</KpziSwitch>
          <KpziButton type="submit" loading>
            Save
          </KpziButton>
        </form>
      </div>
    );
  },
  play: async ({ args, canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    const submit = args.onSubmit as ReturnType<typeof fn>;
    // Submission runs in a task after the key event.
    const settle = () => new Promise((resolve) => setTimeout(resolve, 20));
    const city = KpziAutocompleteObject.get(canvasElement, 'City', options);
    const breakfast = KpziCheckboxObject.get(canvasElement, 'Breakfast', options);

    await step('Enter submits from every control the decision names, once', async () => {
      const controls = [
        breakfast,
        KpziSwitchObject.get(canvasElement, 'Late arrival', options),
        KpziRadioObject.get(canvasElement, 'Single', options),
        KpziCheckboxGroupObject.get(canvasElement, 'Extras', options),
        KpziSearchObject.get(canvasElement, 'Hotel', options),
        city,
        KpziDatePickerObject.get(canvasElement, 'Arrival', options),
        KpziDateRangePickerObject.get(canvasElement, 'Stay', options),
        KpziTimePickerObject.get(canvasElement, 'Time', options),
      ];
      for (const control of controls) {
        submit.mockClear();
        await control.pressEnterOnControl();
        await expect(control.containsFocus).toBe(true);
        await waitFor(() => expect(submit).toHaveBeenCalledWith('Booking'));
        await settle();
        await expect(submit).toHaveBeenCalledTimes(1);
      }
      await expect(breakfast.isChecked).toBe(false);
    });

    await step('While the list is open, Enter only closes it', async () => {
      submit.mockClear();
      await city.type('Am');
      await expect(city.isExpanded).toBe(true);
      await city.pressEnterOnControl();
      await settle();
      await expect(city.isExpanded).toBe(false);
      await expect(submit).not.toHaveBeenCalled();
      await city.pressEnterOnControl();
      await waitFor(() => expect(submit).toHaveBeenCalledTimes(1));
    });

    await step('Textarea and select never submit; a blocked button blocks', async () => {
      submit.mockClear();
      for (const control of [
        KpziTextareaObject.get(canvasElement, 'Notes', options),
        KpziSelectObject.get(canvasElement, 'Country', options),
        KpziCheckboxObject.get(canvasElement, 'Disabled button', options),
        KpziSwitchObject.get(canvasElement, 'Loading button', options),
      ]) {
        await control.pressEnterOnControl();
        await expect(control.isFocused).toBe(true);
        await settle();
      }
      await expect(submit).not.toHaveBeenCalled();
    });
  },
};

export const EnterLight = inTheme('light', enter);
export const EnterDark = inTheme('dark', enter);
