import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { inTheme, tokenColor } from '../../testing';
import '../button/index';
import type {} from '../button/jsx';
import { KpziButtonObject } from '../button/kpzi-button.object';
import './index';
import type {} from './jsx';
import { KpziSelectObject } from './kpzi-select.object';
import { KpziSelect as KpziSelectReact } from './react';

/**
 * Interaction tests for `<kpzi-select>`. Each behaviour is exported once per theme (`inTheme`).
 * All interaction with the select goes through `KpziSelectObject`. Run them with
 * `npm run test-storybook`.
 *
 * Choosing with the keyboard inside the open picker is the browser's own behaviour, driven by
 * trusted key events that user-event cannot produce: it is a manual check (see the docs). These
 * tests pick options the way user-event can (`selectOptions`) and check keyboard focus.
 */

interface InteractionArgs {
  onInput: (value: string) => void;
  onChange: (value: string) => void;
  onSubmit: (data: string[]) => void;
}

const meta: Meta<InteractionArgs> = {
  title: 'Components/Select/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
  args: {
    onInput: fn(),
    onChange: fn(),
    onSubmit: fn(),
  },
};

export default meta;
type Story = StoryObj<InteractionArgs>;

const entries = (form: HTMLFormElement) =>
  [...new FormData(form).entries()].map(([k, v]) => `${k}=${typeof v === 'string' ? v : v.name}`);

const countries = (
  <>
    <option value="">Choose a country</option>
    <option value="be">Belgium</option>
    <option value="gr">Greece</option>
    <option value="nl">Netherlands</option>
  </>
);

// ---- Pick an option and read the value ----

const pickAndRead: Story = {
  render: ({ onInput, onChange }) => (
    <kpzi-select
      label="Country"
      name="country"
      onInput={(event) => onInput(event.currentTarget.value)}
      onChange={(event) => onChange(event.currentTarget.value)}
    >
      {countries}
    </kpzi-select>
  ),
  play: async ({ args, canvasElement, userEvent, step }) => {
    const country = KpziSelectObject.get(canvasElement, 'Country', { user: userEvent });

    await step('The light-DOM options are mirrored into the select', async () => {
      await expect(country.optionLabels).toEqual([
        'Choose a country',
        'Belgium',
        'Greece',
        'Netherlands',
      ]);
      await expect(country.value).toBe('');
      await expect(country.showsPlaceholder).toBe(true);
    });

    await step('Picking an option sets the value and fires input and change once', async () => {
      await country.selectOption('Netherlands');
      await expect(country.value).toBe('nl');
      await expect(country.host.value).toBe('nl');
      await expect(country.host.selectedIndex).toBe(3);
      await expect(country.selectedText).toBe('Netherlands');
      await expect(country.showsPlaceholder).toBe(false);
      await expect(args.onInput).toHaveBeenCalledExactlyOnceWith('nl');
      await expect(args.onChange).toHaveBeenCalledExactlyOnceWith('nl');
    });

    await step('The light-DOM option follows the selection; no attribute is written', async () => {
      await expect(country.host.selectedOptions.map((o) => o.textContent)).toEqual(['Netherlands']);
      await expect(country.host.hasAttribute('value')).toBe(false);
    });

    await step('Setting the value, attribute or index from code fires no events', async () => {
      country.host.value = 'gr';
      await expect(country.selectedText).toBe('Greece');
      country.host.setAttribute('value', 'be');
      await expect(country.selectedText).toBe('Belgium');
      country.host.selectedIndex = 0;
      await expect(country.value).toBe('');
      await expect(args.onInput).toHaveBeenCalledTimes(1);
      await expect(args.onChange).toHaveBeenCalledTimes(1);
    });
  },
};

export const PickAndReadLight = inTheme('light', pickAndRead);
export const PickAndReadDark = inTheme('dark', pickAndRead);

// ---- Label, focus and name ----

const labelAndFocus: Story = {
  render: () => (
    <kpzi-select label="Country" required>
      {countries}
    </kpzi-select>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const country = KpziSelectObject.get(canvasElement, 'Country', { user: userEvent });

    await step('The label names the select; the asterisk is not in the name', async () => {
      await expect(country.accessibleName).toBe('Country');
      await expect(country.showsRequiredMarker).toBe(true);
    });

    await step('Clicking the label focuses the select', async () => {
      await country.clickLabel();
      await expect(country.isFocused).toBe(true);
    });

    await step('Keyboard focus lands on the select and shows the focus outline', async () => {
      await country.blur();
      await country.focus();
      await expect(country.isFocused).toBe(true);
      await expect(country.isFocusVisible).toBe(true);
      // Rendered output; waitFor rides out the outline's colour transition.
      const focusOutline = tokenColor(country.host, '--kpzi-select-outline-focus');
      await waitFor(() => expect(country.outlineColor).toBe(focusOutline));
    });
  },
};

export const LabelAndFocusLight = inTheme('light', labelAndFocus);
export const LabelAndFocusDark = inTheme('dark', labelAndFocus);

// ---- Form submission and reset ----

function FormDemo({ onSubmit }: Pick<InteractionArgs, 'onSubmit'>) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit(entries(event.currentTarget));
  };
  return (
    <form className="sb-column" style={{ width: 'min(100%, 360px)' }} onSubmit={handleSubmit}>
      <kpzi-select label="Country" name="country" value="gr">
        {countries}
      </kpzi-select>
      {/* Plain HTML options, so the `selected` attribute is markup (React warns on it). */}
      <kpzi-select
        label="Delivery"
        name="delivery"
        dangerouslySetInnerHTML={{
          __html:
            '<option value="standard">Standard</option><option value="express" selected>Express</option>',
        }}
      />
      <kpzi-select label="No name">{countries}</kpzi-select>
      <div className="sb-row">
        <kpzi-button variant="primary" type="submit">
          Save
        </kpzi-button>
        <kpzi-button type="reset">Reset</kpzi-button>
      </div>
    </form>
  );
}

const formSubmissionAndReset: Story = {
  render: ({ onSubmit }) => <FormDemo onSubmit={onSubmit} />,
  play: async ({ args, canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    const country = KpziSelectObject.get(canvasElement, 'Country', options);
    const delivery = KpziSelectObject.get(canvasElement, 'Delivery', options);
    const save = KpziButtonObject.get(canvasElement, 'Save', options);
    const form = canvasElement.querySelector('form')!;

    await step('Selects submit name=value: the value attribute, or a selected option', async () => {
      await expect(country.form).toBe(form);
      await expect(delivery.value).toBe('express');
      await save.click();
      await expect(args.onSubmit).toHaveBeenLastCalledWith(['country=gr', 'delivery=express']);
    });

    await step('Picked values are submitted', async () => {
      await country.selectOption('Belgium');
      await delivery.selectOption('Standard');
      await save.click();
      await expect(args.onSubmit).toHaveBeenLastCalledWith(['country=be', 'delivery=standard']);
    });

    await step('Reset restores the initially selected options', async () => {
      await KpziButtonObject.get(canvasElement, 'Reset', options).click();
      await expect(country.value).toBe('gr');
      await expect(delivery.value).toBe('express');
      await save.click();
      await expect(args.onSubmit).toHaveBeenLastCalledWith(['country=gr', 'delivery=express']);
    });
  },
};

export const FormSubmissionAndResetLight = inTheme('light', formSubmissionAndReset);
export const FormSubmissionAndResetDark = inTheme('dark', formSubmissionAndReset);

// ---- Required ----

const requiredValidity: Story = {
  render: () => (
    <form className="sb-column" style={{ width: 'min(100%, 360px)' }}>
      <kpzi-select label="Country" name="country" required>
        {countries}
      </kpzi-select>
    </form>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const country = KpziSelectObject.get(canvasElement, 'Country', { user: userEvent });
    const form = canvasElement.querySelector('form')!;

    await step(
      'The empty placeholder option is valueMissing, with no visible error (#80)',
      async () => {
        await expect(country.isRequired).toBe(true);
        await expect(country.validity.valueMissing).toBe(true);
        await expect(country.validationMessage).not.toBe('');
        await expect(form.checkValidity()).toBe(false);
        await expect(country.isInvalid).toBe(false);
        // Explicitly false: otherwise Chromium exposes the native valueMissing as invalid.
        await expect(country.ariaInvalid).toBe('false');
        await expect(country.description).toBe('');
      },
    );

    await step('Picking a country makes it valid', async () => {
      await country.selectOption('Greece');
      await expect(country.validity.valid).toBe(true);
      await expect(form.checkValidity()).toBe(true);
    });

    await step('Back to the placeholder is valueMissing again', async () => {
      await country.selectOption('Choose a country');
      await expect(country.validity.valueMissing).toBe(true);
    });
  },
};

export const RequiredValidityLight = inTheme('light', requiredValidity);
export const RequiredValidityDark = inTheme('dark', requiredValidity);

// ---- Options change after render ----

function DynamicDemo() {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="sb-column" style={{ width: 'min(100%, 360px)' }}>
      {/* The value arrives before its option does, as with options loaded from a server. */}
      <kpzi-select label="City" name="city" value="ath">
        <option value="">Choose a city</option>
        {loaded && (
          <>
            <option value="ams">Amsterdam</option>
            <option value="ath">Athens</option>
          </>
        )}
      </kpzi-select>
      <kpzi-button onClick={() => setLoaded(true)}>Load cities</kpzi-button>
    </div>
  );
}

const dynamicOptions: Story = {
  render: () => <DynamicDemo />,
  play: async ({ canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    const city = KpziSelectObject.get(canvasElement, 'City', options);

    await step('Before its option exists, the requested value waits', async () => {
      await expect(city.optionLabels).toEqual(['Choose a city']);
      await expect(city.value).toBe('');
    });

    await step('Options added later appear and the waiting value is selected', async () => {
      await KpziButtonObject.get(canvasElement, 'Load cities', options).click();
      await waitFor(() =>
        expect(city.optionLabels).toEqual(['Choose a city', 'Amsterdam', 'Athens']),
      );
      await expect(city.value).toBe('ath');
    });

    await step('Editing an option text or adding one keeps the selection', async () => {
      await city.selectOption('Amsterdam');
      const host = city.host;
      host.options[1].textContent = 'Amsterdam (Schiphol)';
      const option = document.createElement('option');
      option.value = 'ber';
      option.textContent = 'Berlin';
      host.append(option);
      // Reads flush pending mutations, so the host is in step at once.
      await expect(host.options).toHaveLength(4);
      await waitFor(() =>
        expect(city.optionLabels).toEqual([
          'Choose a city',
          'Amsterdam (Schiphol)',
          'Athens',
          'Berlin',
        ]),
      );
      await expect(city.value).toBe('ams');
    });

    await step('Removing the selected option falls back to the default option', async () => {
      city.host.options[1].remove();
      await waitFor(() => expect(city.optionLabels).not.toContain('Amsterdam (Schiphol)'));
      await expect(city.value).toBe('');
    });
  },
};

export const DynamicOptionsLight = inTheme('light', dynamicOptions);
export const DynamicOptionsDark = inTheme('dark', dynamicOptions);

// ---- Disabled options, disabled select and fieldset ----

const disabledStates: Story = {
  render: ({ onChange }) => (
    <form className="sb-column" style={{ width: 'min(100%, 360px)' }}>
      <kpzi-select
        label="Size"
        name="size"
        onChange={(event) => onChange(event.currentTarget.value)}
      >
        <option value="s">Small</option>
        <option value="m" disabled>
          Medium (sold out)
        </option>
        <optgroup label="Large sizes" disabled>
          <option value="l">Large</option>
        </optgroup>
        <option value="xl">Extra large</option>
      </kpzi-select>
      <kpzi-select label="Disabled" name="disabled" value="gr" disabled>
        {countries}
      </kpzi-select>
      <fieldset disabled style={{ margin: 0 }}>
        <legend>Disabled fieldset</legend>
        <kpzi-select label="In the fieldset" name="inherited" value="nl">
          {countries}
        </kpzi-select>
      </fieldset>
    </form>
  ),
  play: async ({ args, canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    const size = KpziSelectObject.get(canvasElement, 'Size', options);
    const disabled = KpziSelectObject.get(canvasElement, 'Disabled', options);
    const inherited = KpziSelectObject.get(canvasElement, 'In the fieldset', options);
    const form = canvasElement.querySelector('form')!;

    await step('Disabled options and groups are mirrored and cannot be picked', async () => {
      await expect(size.groupLabels).toEqual(['Large sizes']);
      await expect(size.disabledOptionLabels).toEqual(['Medium (sold out)', 'Large']);
      await size.selectOption('Medium (sold out)');
      await size.selectOption('Large');
      await expect(size.value).toBe('s');
      await expect(args.onChange).not.toHaveBeenCalled();
      await size.selectOption('Extra large');
      await expect(size.value).toBe('xl');
    });

    await step('Disabled selects are not focusable, changeable or submitted', async () => {
      await expect(disabled.isDisabled).toBe(true);
      await expect(inherited.isDisabled).toBe(true);
      await expect(inherited.host.disabled).toBe(false);
      await disabled.focus();
      await expect(disabled.isFocused).toBe(false);
      await disabled.selectOption('Belgium');
      await expect(disabled.value).toBe('gr');
      await expect(entries(form)).toEqual(['size=xl']);
    });

    await step('Enabling the fieldset enables its select', async () => {
      canvasElement.querySelector('fieldset')!.disabled = false;
      await expect(inherited.isDisabled).toBe(false);
      await expect(entries(form)).toEqual(['size=xl', 'inherited=nl']);
    });
  },
};

export const DisabledStatesLight = inTheme('light', disabledStates);
export const DisabledStatesDark = inTheme('dark', disabledStates);

// ---- Helper and error descriptions ----

function ErrorDemo() {
  const [error, setError] = useState('');
  return (
    <div className="sb-column" style={{ width: 'min(100%, 360px)' }}>
      <kpzi-select label="Country" helper="We ship to these countries." error={error || undefined}>
        {countries}
      </kpzi-select>
      <div className="sb-row">
        <kpzi-button onClick={() => setError('Choose the country we ship your order to.')}>
          Show error
        </kpzi-button>
        <kpzi-button onClick={() => setError('')}>Clear error</kpzi-button>
      </div>
    </div>
  );
}

const errorDescription: Story = {
  render: () => <ErrorDemo />,
  play: async ({ canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    const country = KpziSelectObject.get(canvasElement, 'Country', options);

    await step('The helper text describes the select', async () => {
      await expect(country.description).toBe('We ship to these countries.');
      await expect(country.isInvalid).toBe(false);
      await expect(country.validity.valid).toBe(true);
    });

    await step('An error replaces the helper, sets aria-invalid and customError', async () => {
      await KpziButtonObject.get(canvasElement, 'Show error', options).click();
      await expect(country.description).toBe('Choose the country we ship your order to.');
      await expect(country.isInvalid).toBe(true);
      await expect(country.validity.customError).toBe(true);
      await expect(country.validationMessage).toBe('Choose the country we ship your order to.');
    });

    await step('Clearing the error brings the helper back', async () => {
      await KpziButtonObject.get(canvasElement, 'Clear error', options).click();
      await expect(country.description).toBe('We ship to these countries.');
      await expect(country.isInvalid).toBe(false);
      await expect(country.ariaInvalid).toBe('false');
      await expect(country.validity.valid).toBe(true);
    });
  },
};

export const ErrorDescriptionLight = inTheme('light', errorDescription);
export const ErrorDescriptionDark = inTheme('dark', errorDescription);

// ---- React adapter: controlled ----

function ReactControlled({ onChange }: Pick<InteractionArgs, 'onChange'>) {
  const [country, setCountry] = useState('be');
  return (
    <div className="sb-column" style={{ width: 'min(100%, 360px)' }}>
      <KpziSelectReact
        label="Ship to"
        value={country}
        onChange={(event) => {
          onChange(event.currentTarget.value);
          setCountry(event.currentTarget.value);
        }}
      >
        {countries}
      </KpziSelectReact>
      <output>{country ? `Country: ${country}` : 'No country'}</output>
      <kpzi-button onClick={() => setCountry('')}>Clear country</kpzi-button>
    </div>
  );
}

const reactControlled: Story = {
  render: ({ onChange }) => <ReactControlled onChange={onChange} />,
  play: async ({ args, canvas, canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    const select = KpziSelectObject.get(canvasElement, 'Ship to', options);

    await step('The value from React state is selected', async () => {
      await expect(select.value).toBe('be');
    });

    await step('React state follows the user’s choice', async () => {
      await select.selectOption('Greece');
      await expect(args.onChange).toHaveBeenCalledExactlyOnceWith('gr');
      await expect(await canvas.findByText('Country: gr')).toBeTruthy();
    });

    await step('Setting state from outside updates the select', async () => {
      await KpziButtonObject.get(canvasElement, 'Clear country', options).click();
      await expect(await canvas.findByText('No country')).toBeTruthy();
      await expect(select.value).toBe('');
    });
  },
};

export const ReactControlledLight = inTheme('light', reactControlled);
export const ReactControlledDark = inTheme('dark', reactControlled);
