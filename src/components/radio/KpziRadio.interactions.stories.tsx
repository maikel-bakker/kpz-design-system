import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { inDirection, inTheme, tokenColor, type KpziDirection } from '../../testing';
import '../button/index';
import type {} from '../button/jsx';
import { KpziButtonObject } from '../button/kpzi-button.object';
import './index';
import type {} from './jsx';
import { KpziRadioGroupObject } from './kpzi-radio-group.object';
import { KpziRadio as KpziRadioReact, KpziRadioGroup as KpziRadioGroupReact } from './react';

/**
 * Interaction tests for `<kpzi-radio-group>` and `<kpzi-radio>`. Each behaviour is exported once
 * per theme (`inTheme`); arrow-key navigation also runs right-to-left (`inDirection`). All
 * interaction goes through `KpziRadioGroupObject` and the `KpziRadioObject`s it returns. Run them
 * with `npm run test-storybook`.
 */

interface InteractionArgs {
  onChange: (value: string) => void;
  onInput: (value: string) => void;
  onSubmit: (data: string[]) => void;
}

const meta: Meta<InteractionArgs> = {
  title: 'Components/Radio/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
  args: {
    onChange: fn(),
    onInput: fn(),
    onSubmit: fn(),
  },
};

export default meta;
type Story = StoryObj<InteractionArgs>;

// ---- Semantics ----

const semantics: Story = {
  render: () => (
    <kpzi-radio-group label="Size" value="m">
      <kpzi-radio value="s">Small</kpzi-radio>
      <kpzi-radio value="m">Medium</kpzi-radio>
      <kpzi-radio value="l">Large</kpzi-radio>
    </kpzi-radio-group>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const size = KpziRadioGroupObject.get(canvasElement, 'Size', { user: userEvent });

    await step('The group is a radiogroup named by its legend', async () => {
      await expect(size.role).toBe('radiogroup');
      await expect(size.accessibleName).toBe('Size');
      await expect(size.radios.map((r) => r.accessibleName)).toEqual(['Small', 'Medium', 'Large']);
    });

    await step('Each radio announces its position in the group', async () => {
      await expect(size.radios.map((r) => r.position)).toEqual([
        { index: 1, size: 3 },
        { index: 2, size: 3 },
        { index: 3, size: 3 },
      ]);
    });

    await step('Only the selected radio is checked and in the Tab order', async () => {
      await expect(size.checkedRadio?.accessibleName).toBe('Medium');
      await expect(size.radios.filter((r) => r.isChecked)).toHaveLength(1);
      await expect(size.tabStops.map((r) => r.accessibleName)).toEqual(['Medium']);
    });

    await step('Focusing the group focuses the selected radio with a focus ring', async () => {
      await size.focus();
      await expect(size.focusedRadio?.accessibleName).toBe('Medium');
      await expect(size.radio('Medium').isFocusVisible).toBe(true);
    });
  },
};

export const SemanticsLight = inTheme('light', semantics);
export const SemanticsDark = inTheme('dark', semantics);

// ---- Select by pointer ----

const selectByClick: Story = {
  render: ({ onChange, onInput }) => (
    <kpzi-radio-group
      label="Delivery"
      onChange={(event) => onChange(event.currentTarget.value)}
      onInput={(event) => onInput(event.currentTarget.value)}
    >
      <kpzi-radio value="standard">Standard</kpzi-radio>
      <kpzi-radio value="express">Express</kpzi-radio>
    </kpzi-radio-group>
  ),
  play: async ({ args, canvasElement, userEvent, step }) => {
    const delivery = KpziRadioGroupObject.get(canvasElement, 'Delivery', { user: userEvent });
    const standard = delivery.radio('Standard');
    const express = delivery.radio('Express');

    await step('Nothing is selected; the first radio is the Tab stop', async () => {
      await expect(delivery.value).toBe('');
      await expect(delivery.checkedRadio).toBeUndefined();
      await expect(delivery.tabStops.map((r) => r.accessibleName)).toEqual(['Standard']);
    });

    await step('Clicking a radio selects it and fires input and change once', async () => {
      await express.click();
      await expect(express.isChecked).toBe(true);
      await expect(delivery.value).toBe('express');
      await expect(delivery.host.getAttribute('value')).toBe('express');
      await expect(express.host.checked).toBe(true);
      await expect(args.onInput).toHaveBeenCalledExactlyOnceWith('express');
      await expect(args.onChange).toHaveBeenCalledExactlyOnceWith('express');
      await expect(delivery.tabStops.map((r) => r.accessibleName)).toEqual(['Express']);
    });

    await step('The selected circle is outlined in the selected colour', async () => {
      // Rendered output; waitFor rides out the outline's colour transition.
      const selected = tokenColor(express.host, '--kpzi-radio-selected');
      const outline = tokenColor(standard.host, '--kpzi-radio-outline');
      await waitFor(() => expect(express.outlineColor).toBe(selected));
      await expect(standard.outlineColor).toBe(outline);
    });

    await step('Clicking the other label moves the selection', async () => {
      await standard.clickLabel();
      await expect(standard.isChecked).toBe(true);
      await expect(express.isChecked).toBe(false);
      await expect(express.host.checked).toBe(false);
      await expect(args.onChange).toHaveBeenCalledTimes(2);
      await expect(args.onChange).toHaveBeenLastCalledWith('standard');
    });

    await step('Clicking the selected radio again fires nothing', async () => {
      await standard.click();
      await expect(standard.isChecked).toBe(true);
      await expect(args.onChange).toHaveBeenCalledTimes(2);
      await expect(args.onInput).toHaveBeenCalledTimes(2);
    });
  },
};

export const SelectByClickLight = inTheme('light', selectByClick);
export const SelectByClickDark = inTheme('dark', selectByClick);

// ---- Arrow keys (left-to-right and right-to-left) ----

/**
 * Arrow keys move focus and selection together, wrap at the ends and skip disabled radios. Up and
 * Down are the same in both directions; Left and Right follow the reading direction.
 */
function arrowKeys(direction: KpziDirection): Story {
  // The arrow that moves to the next radio in the reading direction, and the one for previous.
  const forward = direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
  const back = direction === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
  return {
    render: ({ onChange }) => (
      <kpzi-radio-group
        label="Size"
        value="s"
        onChange={(event) => onChange(event.currentTarget.value)}
      >
        <kpzi-radio value="s">Small</kpzi-radio>
        <kpzi-radio value="m">Medium</kpzi-radio>
        <kpzi-radio value="l" disabled>
          Large
        </kpzi-radio>
        <kpzi-radio value="xl">Extra large</kpzi-radio>
      </kpzi-radio-group>
    ),
    play: async ({ args, canvasElement, userEvent, step }) => {
      const size = KpziRadioGroupObject.get(canvasElement, 'Size', { user: userEvent });
      const focusedName = () => size.focusedRadio?.accessibleName;

      await size.focus();

      await step('ArrowDown moves focus and selection to the next radio', async () => {
        await size.press('ArrowDown');
        await expect(focusedName()).toBe('Medium');
        await expect(size.value).toBe('m');
        await expect(size.radio('Medium').isFocusVisible).toBe(true);
        await expect(args.onChange).toHaveBeenLastCalledWith('m');
      });

      await step('The next arrow skips the disabled radio', async () => {
        await size.press('ArrowDown');
        await expect(focusedName()).toBe('Extra large');
        await expect(size.value).toBe('xl');
        await expect(size.radio('Large').isChecked).toBe(false);
      });

      await step('ArrowDown on the last radio wraps to the first', async () => {
        await size.press('ArrowDown');
        await expect(focusedName()).toBe('Small');
        await expect(size.value).toBe('s');
      });

      await step('ArrowUp on the first radio wraps to the last', async () => {
        await size.press('ArrowUp');
        await expect(focusedName()).toBe('Extra large');
        await expect(size.value).toBe('xl');
      });

      await step(
        `${forward} is "next" ${direction === 'rtl' ? 'right-to-left' : 'left-to-right'}`,
        async () => {
          await size.press(forward);
          await expect(focusedName()).toBe('Small');
          await size.press(forward);
          await expect(focusedName()).toBe('Medium');
          await expect(size.value).toBe('m');
        },
      );

      await step(`${back} is "previous"`, async () => {
        await size.press(back);
        await expect(focusedName()).toBe('Small');
        await expect(size.value).toBe('s');
        await size.press(back);
        await expect(focusedName()).toBe('Extra large');
        await expect(size.value).toBe('xl');
      });

      await step('Every move fired change once; one Tab stop remains', async () => {
        await expect(args.onChange).toHaveBeenCalledTimes(8);
        await expect(size.tabStops.map((r) => r.accessibleName)).toEqual(['Extra large']);
      });
    },
  };
}

export const ArrowKeysLight = inTheme('light', inDirection('ltr', arrowKeys('ltr')));
export const ArrowKeysDark = inTheme('dark', inDirection('ltr', arrowKeys('ltr')));
export const ArrowKeysRtlLight = inTheme('light', inDirection('rtl', arrowKeys('rtl')));
export const ArrowKeysRtlDark = inTheme('dark', inDirection('rtl', arrowKeys('rtl')));

// ---- Hidden radios ----

/**
 * A radio hidden with the `hidden` attribute is not the Tab stop, is skipped by the arrow keys and
 * is not counted in "2 of 3". A hidden Tab stop would take the whole group out of the Tab order.
 */
const hiddenRadios: Story = {
  render: () => (
    <kpzi-radio-group label="Size">
      <kpzi-radio value="s" hidden>
        Small
      </kpzi-radio>
      <kpzi-radio value="m">Medium</kpzi-radio>
      <kpzi-radio value="l">Large</kpzi-radio>
    </kpzi-radio-group>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const size = KpziRadioGroupObject.get(canvasElement, 'Size', { user: userEvent });

    await step(
      'The first shown radio is the Tab stop and positions skip the hidden one',
      async () => {
        await expect(size.tabStops.map((r) => r.accessibleName)).toEqual(['Medium']);
        await expect(size.radios.map((r) => r.position)).toEqual([
          { index: 0, size: 0 },
          { index: 1, size: 2 },
          { index: 2, size: 2 },
        ]);
      },
    );

    await step('Arrow keys skip the hidden radio when wrapping', async () => {
      await size.focus();
      await size.press('ArrowUp');
      await expect(size.focusedRadio?.accessibleName).toBe('Large');
      await expect(size.value).toBe('l');
      await size.press('ArrowDown');
      await expect(size.focusedRadio?.accessibleName).toBe('Medium');
      await expect(size.value).toBe('m');
      await expect(size.radio('Small').isChecked).toBe(false);
    });

    await step('Hiding and showing a radio later updates the Tab stop and positions', async () => {
      size.host.value = '';
      size.radio('Medium').host.hidden = true;
      await waitFor(() => expect(size.tabStops.map((r) => r.accessibleName)).toEqual(['Large']));
      await expect(size.radio('Large').position).toEqual({ index: 1, size: 1 });
      size.radio('Small').host.hidden = false;
      await waitFor(() => expect(size.tabStops.map((r) => r.accessibleName)).toEqual(['Small']));
      await expect(size.radio('Large').position).toEqual({ index: 2, size: 2 });
    });
  },
};

export const HiddenRadiosLight = inTheme('light', hiddenRadios);
export const HiddenRadiosDark = inTheme('dark', hiddenRadios);

// ---- Space ----

const spaceSelects: Story = {
  render: ({ onChange }) => (
    <kpzi-radio-group label="Plan" onChange={(event) => onChange(event.currentTarget.value)}>
      <kpzi-radio value="personal">Personal</kpzi-radio>
      <kpzi-radio value="team">Team</kpzi-radio>
    </kpzi-radio-group>
  ),
  play: async ({ args, canvasElement, userEvent, step }) => {
    const plan = KpziRadioGroupObject.get(canvasElement, 'Plan', { user: userEvent });

    await step('With nothing selected, focus lands on the first radio, unselected', async () => {
      await plan.focus();
      await expect(plan.focusedRadio?.accessibleName).toBe('Personal');
      await expect(plan.value).toBe('');
    });

    await step('Space selects the focused radio', async () => {
      await plan.press(' ');
      await expect(plan.value).toBe('personal');
      await expect(plan.radio('Personal').isChecked).toBe(true);
      await expect(args.onChange).toHaveBeenCalledExactlyOnceWith('personal');
    });

    await step('Space on another focused radio selects it', async () => {
      await plan.radio('Team').pressSpace();
      await expect(plan.value).toBe('team');
      await expect(plan.radio('Personal').isChecked).toBe(false);
      await expect(args.onChange).toHaveBeenCalledTimes(2);
    });
  },
};

export const SpaceSelectsLight = inTheme('light', spaceSelects);
export const SpaceSelectsDark = inTheme('dark', spaceSelects);

// ---- Form submission and reset ----

function FormDemo({ onSubmit }: Pick<InteractionArgs, 'onSubmit'>) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit(
      [...new FormData(event.currentTarget).entries()].map(
        ([k, v]) => `${k}=${typeof v === 'string' ? v : v.name}`,
      ),
    );
  };
  return (
    <form className="sb-column" onSubmit={handleSubmit}>
      <kpzi-radio-group label="Size" name="size" value="m">
        <kpzi-radio value="s">Small</kpzi-radio>
        <kpzi-radio value="m">Medium</kpzi-radio>
      </kpzi-radio-group>
      <kpzi-radio-group label="Colour" name="colour">
        <kpzi-radio value="red">Red</kpzi-radio>
        <kpzi-radio value="blue" checked>
          Blue
        </kpzi-radio>
      </kpzi-radio-group>
      <kpzi-radio-group label="Gift wrap" name="wrap">
        <kpzi-radio value="yes">Yes</kpzi-radio>
        <kpzi-radio value="no">No</kpzi-radio>
      </kpzi-radio-group>
      <div className="sb-row">
        <kpzi-button variant="primary" type="submit">
          Place order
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
    const size = KpziRadioGroupObject.get(canvasElement, 'Size', options);
    const colour = KpziRadioGroupObject.get(canvasElement, 'Colour', options);
    const wrap = KpziRadioGroupObject.get(canvasElement, 'Gift wrap', options);
    const form = canvasElement.querySelector('form')!;

    await step('Groups are associated with their form', async () => {
      await expect(size.form).toBe(form);
      await expect(colour.form).toBe(form);
    });

    await step('A checked radio selects its group when the group has no value', async () => {
      await expect(colour.value).toBe('blue');
      await expect(colour.radio('Blue').isChecked).toBe(true);
    });

    await step(
      'Each group submits its selected value; an empty group submits nothing',
      async () => {
        form.requestSubmit();
        await expect(args.onSubmit).toHaveBeenLastCalledWith(['size=m', 'colour=blue']);

        await size.radio('Small').click();
        await colour.radio('Red').click();
        await wrap.radio('Yes').click();
        form.requestSubmit();
        await expect(args.onSubmit).toHaveBeenLastCalledWith(['size=s', 'colour=red', 'wrap=yes']);
      },
    );

    await step('Reset restores the initial selection of each group', async () => {
      await KpziButtonObject.get(canvasElement, 'Reset', options).click();
      await expect(size.value).toBe('m');
      await expect(size.radio('Medium').isChecked).toBe(true);
      await expect(colour.value).toBe('blue');
      await expect(wrap.value).toBe('');
      await expect(wrap.checkedRadio).toBeUndefined();
      form.requestSubmit();
      await expect(args.onSubmit).toHaveBeenLastCalledWith(['size=m', 'colour=blue']);
    });
  },
};

export const FormSubmissionAndResetLight = inTheme('light', formSubmissionAndReset);
export const FormSubmissionAndResetDark = inTheme('dark', formSubmissionAndReset);

// ---- Required validity ----

const requiredValidity: Story = {
  render: () => (
    <form className="sb-column">
      <kpzi-radio-group label="Payment method" name="pay" required>
        <kpzi-radio value="card">Card</kpzi-radio>
        <kpzi-radio value="paypal">PayPal</kpzi-radio>
      </kpzi-radio-group>
    </form>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const pay = KpziRadioGroupObject.get(canvasElement, 'Payment method', { user: userEvent });
    const form = canvasElement.querySelector('form')!;

    await step('Required with nothing selected is valueMissing, not shown (#80)', async () => {
      await expect(pay.isRequired).toBe(true);
      await expect(pay.validity.valueMissing).toBe(true);
      await expect(pay.validationMessage).not.toBe('');
      await expect(form.checkValidity()).toBe(false);
      await expect(pay.isInvalid).toBe(false);
      await expect(pay.description).toBe('');
    });

    await step('Selecting a radio makes the form valid', async () => {
      await pay.radio('PayPal').click();
      await expect(pay.validity.valid).toBe(true);
      await expect(form.checkValidity()).toBe(true);
    });
  },
};

export const RequiredValidityLight = inTheme('light', requiredValidity);
export const RequiredValidityDark = inTheme('dark', requiredValidity);

// ---- Disabled: a radio, the group, and a disabled fieldset ----

const disabled: Story = {
  render: ({ onChange }) => (
    <form className="sb-column">
      <kpzi-radio-group
        label="Own attribute"
        name="own"
        value="a"
        disabled
        onChange={(event) => onChange(event.currentTarget.value)}
      >
        <kpzi-radio value="a">Option A</kpzi-radio>
        <kpzi-radio value="b">Option B</kpzi-radio>
      </kpzi-radio-group>
      <fieldset disabled style={{ margin: 0 }}>
        <legend>Disabled fieldset</legend>
        <kpzi-radio-group label="Inherited" name="inherited" value="c">
          <kpzi-radio value="c">Option C</kpzi-radio>
          <kpzi-radio value="d">Option D</kpzi-radio>
        </kpzi-radio-group>
      </fieldset>
    </form>
  ),
  play: async ({ args, canvasElement, userEvent, step }) => {
    const options = { user: userEvent };
    const own = KpziRadioGroupObject.get(canvasElement, 'Own attribute', options);
    const inherited = KpziRadioGroupObject.get(canvasElement, 'Inherited', options);
    const form = canvasElement.querySelector('form')!;

    await step('Both groups and all their radios are disabled and not submitted', async () => {
      await expect(own.isDisabled).toBe(true);
      await expect(inherited.isDisabled).toBe(true);
      await expect(inherited.host.disabled).toBe(false);
      await expect([...own.radios, ...inherited.radios].every((r) => r.isDisabled)).toBe(true);
      await expect([...new FormData(form).keys()]).toEqual([]);
    });

    await step('Clicks and focus do nothing', async () => {
      await own.radio('Option B').click();
      await inherited.radio('Option D').clickLabel();
      await expect(own.value).toBe('a');
      await expect(inherited.value).toBe('c');
      await expect(args.onChange).not.toHaveBeenCalled();
      await own.focus();
      await expect(own.focusedRadio).toBeUndefined();
    });

    await step('Enabling the fieldset enables its group', async () => {
      canvasElement.querySelector('fieldset')!.disabled = false;
      await expect(inherited.isDisabled).toBe(false);
      await expect(inherited.radios.some((r) => r.isDisabled)).toBe(false);
      await expect([...new FormData(form).entries()]).toEqual([['inherited', 'c']]);
    });
  },
};

export const DisabledLight = inTheme('light', disabled);
export const DisabledDark = inTheme('dark', disabled);

// ---- Helper and error descriptions ----

function ErrorDemo() {
  const [error, setError] = useState('');
  return (
    <div className="sb-column">
      <kpzi-radio-group
        label="Payment method"
        helper="You will not be charged until the order ships."
        error={error || undefined}
      >
        <kpzi-radio value="card">Card</kpzi-radio>
        <kpzi-radio value="paypal">PayPal</kpzi-radio>
      </kpzi-radio-group>
      <div className="sb-row">
        <kpzi-button onClick={() => setError('Choose how you want to pay.')}>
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
    const pay = KpziRadioGroupObject.get(canvasElement, 'Payment method', options);
    const show = KpziButtonObject.get(canvasElement, 'Show error', options);
    const clear = KpziButtonObject.get(canvasElement, 'Clear error', options);

    await step('The helper text describes the group', async () => {
      await expect(pay.description).toBe('You will not be charged until the order ships.');
      await expect(pay.isInvalid).toBe(false);
      await expect(pay.validity.valid).toBe(true);
    });

    await step('An error replaces the helper and marks the group and radios invalid', async () => {
      await show.click();
      await expect(pay.description).toBe('Choose how you want to pay.');
      await expect(pay.isInvalid).toBe(true);
      await expect(pay.radios.every((r) => r.isInvalid)).toBe(true);
      await expect(pay.validity.customError).toBe(true);
      await expect(pay.validationMessage).toBe('Choose how you want to pay.');
    });

    await step('Clearing the error brings the helper back', async () => {
      await clear.click();
      await expect(pay.description).toBe('You will not be charged until the order ships.');
      await expect(pay.isInvalid).toBe(false);
      await expect(pay.radios.some((r) => r.isInvalid)).toBe(false);
      await expect(pay.validity.valid).toBe(true);
    });
  },
};

export const ErrorDescriptionLight = inTheme('light', errorDescription);
export const ErrorDescriptionDark = inTheme('dark', errorDescription);

// ---- Selection from code ----

const selectFromCode: Story = {
  render: ({ onChange }) => (
    <kpzi-radio-group label="Size" onChange={(event) => onChange(event.currentTarget.value)}>
      <kpzi-radio value="s">Small</kpzi-radio>
      <kpzi-radio value="m">Medium</kpzi-radio>
    </kpzi-radio-group>
  ),
  play: async ({ args, canvasElement, userEvent, step }) => {
    const size = KpziRadioGroupObject.get(canvasElement, 'Size', { user: userEvent });

    await step('Setting the group value selects that radio, without events', async () => {
      size.host.value = 'm';
      await expect(size.radio('Medium').isChecked).toBe(true);
      await expect(size.radio('Medium').host.checked).toBe(true);
      await expect(args.onChange).not.toHaveBeenCalled();
    });

    await step('Checking a radio from code moves the group value', async () => {
      size.radio('Small').host.checked = true;
      await expect(size.value).toBe('s');
      await expect(size.radio('Medium').isChecked).toBe(false);
      await expect(args.onChange).not.toHaveBeenCalled();
    });

    await step('A value that matches no radio selects none', async () => {
      size.host.value = 'xl';
      await expect(size.checkedRadio).toBeUndefined();
      await expect(size.tabStops.map((r) => r.accessibleName)).toEqual(['Small']);
    });
  },
};

export const SelectFromCodeLight = inTheme('light', selectFromCode);
export const SelectFromCodeDark = inTheme('dark', selectFromCode);

// ---- React adapter: controlled ----

function ReactControlled({ onChange }: Pick<InteractionArgs, 'onChange'>) {
  const [size, setSize] = useState('s');
  return (
    <div className="sb-column">
      <KpziRadioGroupReact
        label="Size"
        value={size}
        onChange={(event) => {
          onChange(event.currentTarget.value);
          setSize(event.currentTarget.value);
        }}
      >
        <KpziRadioReact value="s">Small</KpziRadioReact>
        <KpziRadioReact value="m">Medium</KpziRadioReact>
      </KpziRadioGroupReact>
      <output>Selected: {size}</output>
    </div>
  );
}

const reactControlled: Story = {
  render: ({ onChange }) => <ReactControlled onChange={onChange} />,
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const size = KpziRadioGroupObject.get(canvasElement, 'Size', { user: userEvent });
    await size.radio('Medium').click();
    await expect(args.onChange).toHaveBeenCalledExactlyOnceWith('m');
    await expect(await canvas.findByText('Selected: m')).toBeTruthy();
    await expect(size.radio('Medium').isChecked).toBe(true);
  },
};

export const ReactControlledLight = inTheme('light', reactControlled);
export const ReactControlledDark = inTheme('dark', reactControlled);
