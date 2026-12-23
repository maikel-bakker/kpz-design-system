import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';
import { inDirection, inTheme, tokenColor } from '../../testing';
import './index';
import type {} from './jsx';
import { KpziTimePickerObject } from './kpzi-time-picker.object';

const meta: Meta = {
  title: 'Components/Time picker/Interaction tests',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
};
export default meta;
type Story = StoryObj;
const renders: Story = {
  render: () => <kpzi-time-picker label="Start time" value="09:15" />,
  play: async ({ canvasElement, userEvent, step }) => {
    const component = await KpziTimePickerObject.find(canvasElement, 'Start time', {
      user: userEvent,
    });
    await step('The input renders with the theme text token', async () => {
      await expect(component.textColor).toBe(
        tokenColor(component.host, '--kpzi-time-picker-field-text'),
      );
    });
  },
};
export const RendersLight = inTheme('light', renders);
export const RendersDark = inTheme('dark', renders);
const opens: Story = {
  render: () => <kpzi-time-picker label="Appointment" value="09:15" />,
  play: async ({ canvasElement, userEvent, step }) => {
    const component = await KpziTimePickerObject.find(canvasElement, 'Appointment', {
      user: userEvent,
    });
    await step('The clock button opens the modal and focuses the hour', async () => {
      await component.open();
      await expect(component.isOpen).toBe(true);
      await expect(component.focusedElement).toBe(component.hour);
      await expect(component.dialog.getAttribute('aria-labelledby')).toBe('headline');
      await expect(component.hour.getAttribute('aria-valuenow')).toBe('9');
      await expect(component.minute.getAttribute('aria-valuenow')).toBe('15');
      await expect(component.dial.hidden).toBe(true);
      await expect(component.periodGroup.getAttribute('aria-label')).toBe('AM or PM');
    });
    await step('Cancel closes without changing the value', async () => {
      await component.typeMinute('30');
      await component.cancel();
      await expect(component.value).toBe('09:15');
      await waitFor(() => expect(component.focusedElement).toBe(component.input));
      await component.open();
      await expect(component.minute.value).toBe('15');
      await component.cancel();
    });
  },
};
export const OpensLight = inTheme('light', opens);
export const OpensDark = inTheme('dark', opens);

const dialSemantics: Story = {
  render: () => <kpzi-time-picker label="Dial time" value="13:00" mode="dial" hour-cycle="h23" />,
  play: async ({ canvasElement, userEvent }) => {
    const component = await KpziTimePickerObject.find(canvasElement, 'Dial time', {
      user: userEvent,
    });
    await component.open();
    await expect(component.dial.hidden).toBe(false);
    await expect(getComputedStyle(component.periodGroup).display).toBe('none');
    await expect(component.dialButtons).toHaveLength(24);
    await expect(component.dial.getAttribute('role')).toBe('group');
    await expect(component.dial.getAttribute('aria-label')).toBe('Time dial, Hour');
    await expect(component.dialButtons.every((button) => button.hasAttribute('aria-pressed'))).toBe(
      true,
    );
    await expect(
      component.dialButtons.filter((button) => button.getAttribute('aria-pressed') === 'true'),
    ).toHaveLength(1);
    await expect(
      component.dialButton(12)?.style.getPropertyValue('--kpzi-time-picker-dial-angle'),
    ).toBe('0deg');
    await expect(
      component.dialButton(6)?.style.getPropertyValue('--kpzi-time-picker-dial-angle'),
    ).toBe('180deg');
    await expect(
      component.dialButton(0)?.style.getPropertyValue('--kpzi-time-picker-dial-angle'),
    ).toBe('-360deg');
    await expect(getComputedStyle(component.dial, '::before').transform).not.toBe('none');
    await component.cancel();
  },
};
export const DialSemanticsLight = inTheme('light', dialSemantics);
export const DialSemanticsDark = inTheme('dark', dialSemantics);

const externallyOpen: Story = {
  render: () => <kpzi-time-picker label="Open time" value="10:00" open />,
  play: async ({ canvasElement, userEvent }) => {
    const component = await KpziTimePickerObject.find(canvasElement, 'Open time', {
      user: userEvent,
    });
    await expect(component.isOpen).toBe(true);
    await expect(component.focusedElement).toBe(component.hour);
    await component.cancel();
    await expect(component.isOpen).toBe(false);
  },
};
export const ExternallyOpenLight = inTheme('light', externallyOpen);
export const ExternallyOpenDark = inTheme('dark', externallyOpen);

const openProperty: Story = {
  render: () => <kpzi-time-picker label="Property open" value="10:00" hour-cycle="h23" />,
  play: async ({ canvasElement, userEvent }) => {
    const component = await KpziTimePickerObject.find(canvasElement, 'Property open', {
      user: userEvent,
    });
    component.host.open = true;
    await expect(component.isOpen).toBe(true);
    await expect(component.dialog.getAttribute('aria-labelledby')).toBe('headline');
    await component.typeHour('15');
    component.host.open = false;
    await expect(component.isOpen).toBe(false);
    await expect(component.value).toBe('10:00');
    component.host.open = true;
    await expect(component.hour.value).toBe('10');
    component.host.open = false;
  },
};
export const OpenPropertyLight = inTheme('light', openProperty);
export const OpenPropertyDark = inTheme('dark', openProperty);

const modeAndSegments: Story = {
  render: () => (
    <kpzi-time-picker label="Mode and segments" value="13:05" hour-cycle="h23" step={300} />
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const component = await KpziTimePickerObject.find(canvasElement, 'Mode and segments', {
      user: userEvent,
    });
    await component.open();
    await expect(component.dial.hidden).toBe(true);
    await component.toggleMode();
    await expect(component.dial.hidden).toBe(false);
    await expect(component.modeButton.textContent).toBe('Use input');
    const midnight = component.dialButton(0);
    await expect(midnight).toBeDefined();
    await userEvent.click(midnight!);
    await expect(component.hour.value).toBe('00');
    await expect(component.dial.getAttribute('aria-label')).toBe('Time dial, Minute');
    await expect(
      component.dialButtons.filter((button) => button.getAttribute('aria-pressed') === 'true'),
    ).toHaveLength(1);
    await expect(component.focusedElement).toBe(component.dialButton(1));
    await userEvent.keyboard('{ArrowUp}');
    await expect(component.minute.value).toBe('10');
    await expect(component.focusedElement).toBe(component.dialButton(2));
    await component.toggleMode();
    await expect(component.dial.hidden).toBe(true);
    await expect(component.hour.getAttribute('aria-valuemin')).toBe('0');
    await expect(component.hour.getAttribute('aria-valuemax')).toBe('23');
    await expect(component.minute.getAttribute('aria-valuemax')).toBe('59');
    await userEvent.click(component.hour);
    await expect(component.focusedElement).toBe(component.hour);
    await step('Typed segments retain the selected 24-hour value', async () => {
      await component.typeHour('14');
      await component.typeMinute('30');
      await expect(component.hour.value).toBe('14');
      await expect(component.minute.value).toBe('30');
      await expect(component.focusedElement).toBe(component.minute);
      await component.commit();
      await expect(component.value).toBe('14:30');
    });
  },
};
export const ModeAndSegmentsLight = inTheme('light', modeAndSegments);
export const ModeAndSegmentsDark = inTheme('dark', modeAndSegments);

const periodRadios: Story = {
  render: () => (
    <kpzi-time-picker label="Noon" value="00:00" hour-cycle="h12" mode="dial" lang="en-US" />
  ),
  play: async ({ canvasElement, userEvent }) => {
    const component = await KpziTimePickerObject.find(canvasElement, 'Noon', { user: userEvent });
    await component.open();
    await expect(component.periodGroup.getAttribute('role')).toBe('radiogroup');
    await expect(component.periodButtons).toHaveLength(2);
    await expect(component.periodButtons.filter((button) => button.tabIndex === 0)).toHaveLength(1);
    await expect(component.periodButtons.map((button) => button.textContent)).toEqual(['AM', 'PM']);
    await userEvent.click(component.periodButtons[0]);
    await userEvent.keyboard('{ArrowRight}');
    await expect(component.focusedElement).toBe(component.periodButtons[1]);
    await expect(component.periodButtons[1].getAttribute('aria-checked')).toBe('true');
    await expect(component.focusedElement).toBe(component.periodButtons[1]);
    await component.typeHour('12');
    await expect(component.hour.getAttribute('aria-valuetext')).toBe('12:00 PM');
    await expect(component.focusedElement).toBe(component.hour);
    await component.commit();
    await expect(component.value).toBe('12:00');
    await waitFor(() => expect(component.focusedElement).toBe(component.input));
  },
};
export const PeriodRadiosLight = inTheme('light', periodRadios);
export const PeriodRadiosDark = inTheme('dark', periodRadios);
export const PeriodRadiosRtlLight = inTheme('light', inDirection('rtl', periodRadios));
export const PeriodRadiosRtlDark = inTheme('dark', inDirection('rtl', periodRadios));

const translatedLabels: Story = {
  render: () => (
    <kpzi-time-picker
      label="Heure de début"
      choose-label="Choisir l’heure"
      select-label="Sélectionner une heure"
      cancel-label="Annuler"
      confirm-label="Valider"
      hour-label="Heure"
      minute-label="Minutes"
      periods-label="Période"
      use-dial-label="Utiliser le cadran"
      use-input-label="Saisir une heure"
      dial-label="Cadran"
      format-label="Format local"
      value="09:15"
      hour-cycle="h12"
      lang="fr-FR"
    />
  ),
  play: async ({ canvasElement, userEvent }) => {
    const component = await KpziTimePickerObject.find(canvasElement, 'Heure de début', {
      user: userEvent,
    });
    await expect(component.openButton.getAttribute('aria-label')).toBe('Choisir l’heure');
    await component.open();
    await expect(component.dialogHeadline).toBe('Sélectionner une heure');
    await expect(component.periodGroup.getAttribute('aria-label')).toBe('Période');
    await expect(component.modeButton.textContent).toBe('Utiliser le cadran');
    await expect(component.helperText).toContain('Format local:');
    await component.toggleMode();
    await expect(component.dial.getAttribute('aria-label')).toBe('Cadran, Heure');
    await expect(component.modeButton.textContent).toBe('Saisir une heure');
    await component.cancel();
    await expect(component.cancelButton.textContent).toBe('Annuler');
    await expect(component.confirmButton.textContent).toBe('Valider');
  },
};
export const TranslatedLabelsLight = inTheme('light', translatedLabels);
export const TranslatedLabelsDark = inTheme('dark', translatedLabels);

const escapeReturn: Story = {
  render: () => (
    <kpzi-time-picker label="Escape time" value="08:45" hour-cycle="h12" lang="en-US" />
  ),
  play: async ({ canvasElement, userEvent }) => {
    const component = await KpziTimePickerObject.find(canvasElement, 'Escape time', {
      user: userEvent,
    });
    await component.open();
    await component.selectPeriod('AM');
    await expect(component.focusedElement).toBe(component.periodButtons[0]);
    await userEvent.keyboard('{Escape}');
    await expect(component.isOpen).toBe(false);
    await expect(component.value).toBe('08:45');
    await waitFor(() => expect(component.focusedElement).toBe(component.input));
  },
};
export const EscapeReturnLight = inTheme('light', escapeReturn);
export const EscapeReturnDark = inTheme('dark', escapeReturn);

const rtlKeys: Story = {
  render: () => <kpzi-time-picker label="RTL time" value="09:15" mode="dial" />,
  play: async ({ canvasElement, userEvent }) => {
    const component = await KpziTimePickerObject.find(canvasElement, 'RTL time', {
      user: userEvent,
    });
    await component.open();
    await userEvent.keyboard('{ArrowRight}');
    await expect(component.focusedElement).toBe(component.hour);
    await component.cancel();
  },
};
export const RtlKeysLight = inTheme('light', inDirection('rtl', rtlKeys));
export const RtlKeysDark = inTheme('dark', inDirection('rtl', rtlKeys));

const contract: Story = {
  render: () => (
    <form style={{ minBlockSize: 520 }}>
      <kpzi-time-picker label="Alarm" value="22:00" hour-cycle="h23" mode="dial" name="alarm" />
      <button className="kpzi-button kpzi-button--secondary" type="submit">
        Save
      </button>
    </form>
  ),
  play: async ({ canvasElement, userEvent, step }) => {
    const component = await KpziTimePickerObject.find(canvasElement, 'Alarm', { user: userEvent });
    await component.open();
    await step('24-hour arrow keys wrap through 23 to midnight', async () => {
      await userEvent.keyboard('{ArrowUp}');
      await expect(component.hour.value).toBe('23');
      await expect(component.focusedElement).toBe(component.hour);
      await userEvent.keyboard('{ArrowUp}');
      await expect(component.hour.value).toBe('00');
      await expect(component.focusedElement).toBe(component.hour);
    });
    await step('Midnight commits and submits as ISO HH:mm', async () => {
      await component.commit();
      await waitFor(() => expect(component.host.open).toBe(false));
      await waitFor(() => expect(component.focusedElement).toBe(component.input));
      await expect(component.value).toBe('00:00');
      await expect(new FormData(canvasElement.querySelector('form')!).get('alarm')).toBe('00:00');
      canvasElement.querySelector('form')!.reset();
      await expect(component.value).toBe('22:00');
    });
  },
};
export const ContractLight = inTheme('light', contract);
export const ContractDark = inTheme('dark', contract);

const localizedInput: Story = {
  render: () => <kpzi-time-picker label="Start" value="14:30" hour-cycle="h12" lang="en-US" />,
  play: async ({ canvasElement, userEvent, step }) => {
    const component = await KpziTimePickerObject.find(canvasElement, 'Start', { user: userEvent });
    await step('Displays and parses the locale hour cycle while keeping ISO output', async () => {
      await expect(component.input.value).toBe('2:30 PM');
      await component.type('12:05 AM');
      await expect(component.value).toBe('00:05');
      await component.clear();
      await expect(component.value).toBe('');
      await expect(component.input.value).toBe('');
    });
  },
};
export const LocalizedInputLight = inTheme('light', localizedInput);
export const LocalizedInputDark = inTheme('dark', localizedInput);

const localizedPrefixAndDigits: Story = {
  render: () => (
    <>
      <kpzi-time-picker label="Chinese time" value="13:05" hour-cycle="h12" lang="zh-CN" />
      <kpzi-time-picker
        label="Bengali time"
        value="13:05"
        hour-cycle="h12"
        lang="bn-BD-u-nu-beng"
      />
    </>
  ),
  play: async ({ canvasElement, userEvent }) => {
    const chinese = await KpziTimePickerObject.find(canvasElement, 'Chinese time', {
      user: userEvent,
    });
    await chinese.type('下午2:30');
    await expect(chinese.value).toBe('14:30');
    const bengali = await KpziTimePickerObject.find(canvasElement, 'Bengali time', {
      user: userEvent,
    });
    await bengali.type('২:৩০ PM');
    await expect(bengali.value).toBe('14:30');
  },
};
export const LocalizedPrefixAndDigitsLight = inTheme('light', localizedPrefixAndDigits);
export const LocalizedPrefixAndDigitsDark = inTheme('dark', localizedPrefixAndDigits);

const localizedDial: Story = {
  render: () => (
    <kpzi-time-picker label="وقت البدء" value="13:00" mode="dial" hour-cycle="h23" lang="ar-EG" />
  ),
  play: async ({ canvasElement, userEvent }) => {
    const component = await KpziTimePickerObject.find(canvasElement, 'وقت البدء', {
      user: userEvent,
    });
    await component.open();
    await expect(component.hour.value).toBe('١٣');
    await expect(component.dialButton(0)?.textContent).toBe('٠٠');
    await component.cancel();
  },
};
export const LocalizedDialLight = inTheme('light', inDirection('rtl', localizedDial));
export const LocalizedDialDark = inTheme('dark', inDirection('rtl', localizedDial));

const bounds: Story = {
  render: () => (
    <kpzi-time-picker label="Office hours" value="09:00" min="08:00" max="17:00" hour-cycle="h23" />
  ),
  play: async ({ canvasElement, userEvent }) => {
    const component = await KpziTimePickerObject.find(canvasElement, 'Office hours', {
      user: userEvent,
    });
    await component.type('18:00');
    await expect(component.value).toBe('09:00');
    await expect(component.isValid).toBe(false);
  },
};
export const BoundsLight = inTheme('light', bounds);
export const BoundsDark = inTheme('dark', bounds);

const seconds: Story = {
  render: () => (
    <form>
      <kpzi-time-picker
        label="Seconds"
        name="time"
        value="09:15:30"
        min="09:00"
        max="10:00"
        step={30}
        hour-cycle="h23"
        lang="en-GB"
      />
    </form>
  ),
  play: async ({ canvasElement, userEvent }) => {
    const component = await KpziTimePickerObject.find(canvasElement, 'Seconds', {
      user: userEvent,
    });
    const form = canvasElement.querySelector('form')!;
    await expect(component.input.value).toMatch(/^0?9:15:30$/);
    await expect(component.isValid).toBe(true);
    await component.open();
    const second = component.second;
    await expect(second.getAttribute('aria-label')).toBe('Second');
    await expect(second.getAttribute('aria-valuenow')).toBe('30');
    await userEvent.click(second);
    await userEvent.keyboard('{ArrowUp}');
    await expect(component.minute.value).toBe('16');
    await expect(second.value).toBe('00');
    let openAtChange: boolean | undefined;
    component.host.addEventListener('change', () => {
      openAtChange = component.host.open;
    });
    await component.commit();
    await expect(openAtChange).toBe(false);
    await expect(component.value).toBe('09:16:00');
    await expect(new FormData(form).get('time')).toBe('09:16:00');
    form.reset();
    await expect(component.value).toBe('09:15:30');
    await component.clear();
    await component.type('09:15:15');
    await expect(component.value).toBe('09:15:15');
    await expect(component.host.validity.stepMismatch).toBe(true);
    await component.clear();
    await component.type('10:00:30');
    await expect(component.isValid).toBe(false);
  },
};
export const SecondsLight = inTheme('light', seconds);
export const SecondsDark = inTheme('dark', seconds);

const localizedSeconds: Story = {
  render: () => (
    <kpzi-time-picker
      label="Localized seconds"
      value="14:03:15"
      min="00:00:15"
      step={60}
      mode="dial"
      hour-cycle="h12"
      lang="en-US"
    />
  ),
  play: async ({ canvasElement, userEvent }) => {
    const component = await KpziTimePickerObject.find(canvasElement, 'Localized seconds', {
      user: userEvent,
    });
    await expect(component.input.value).toBe('2:03:15 PM');
    await component.type('2:04:15 PM');
    await expect(component.value).toBe('14:04:15');
    await expect(component.isValid).toBe(true);
    await component.open();
    await userEvent.click(component.second);
    await expect(component.dial.getAttribute('aria-label')).toBe('Time dial, Second');
    await userEvent.click(component.dialButton(9)!);
    await component.commit();
    await expect(component.value).toBe('14:04:45');
    await expect(component.host.validity.stepMismatch).toBe(true);
  },
};
export const LocalizedSecondsLight = inTheme('light', localizedSeconds);
export const LocalizedSecondsDark = inTheme('dark', localizedSeconds);

export const SecondsStepBase: Story = {
  render: () => (
    <kpzi-time-picker
      label="Offset seconds"
      value="09:15:15"
      step={60}
      hour-cycle="h23"
      lang="en-GB"
    />
  ),
  play: async ({ canvasElement, userEvent }) => {
    const component = await KpziTimePickerObject.find(canvasElement, 'Offset seconds', {
      user: userEvent,
    });
    await expect(component.isValid).toBe(true);
    await component.open();
    await expect(component.second.hidden).toBe(false);
    await component.cancel();
    await component.type('09:16:15');
    await expect(component.isValid).toBe(true);
    await component.clear();
    await component.type('09:16:00');
    await expect(component.value).toBe('09:16:00');
    await expect(component.host.validity.stepMismatch).toBe(true);
  },
};

export const SecondsStepCarries: Story = {
  render: () => (
    <kpzi-time-picker label="Ninety seconds" value="09:00" step={90} hour-cycle="h23" />
  ),
  play: async ({ canvasElement, userEvent }) => {
    const component = await KpziTimePickerObject.find(canvasElement, 'Ninety seconds', {
      user: userEvent,
    });
    await component.open();
    await userEvent.click(component.second);
    await userEvent.keyboard('{ArrowUp}');
    await expect(component.minute.value).toBe('01');
    await expect(component.second.value).toBe('30');
    await component.commit();
    await expect(component.value).toBe('09:01:30');
    await expect(component.isValid).toBe(true);
  },
};
