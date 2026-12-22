import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { inTheme, tokenColor } from '../../testing';
import './index';
import type {} from './jsx';
import type {} from '../checkbox/jsx';
import { KpziCheckboxGroupObject } from './kpzi-checkbox-group.object';

const meta: Meta = {
  title: 'Components/Checkbox group/Interaction tests',
  tags: ['!autodocs'],
};
export default meta;
type Story = StoryObj;

const selection: Story = {
  render: () => (
    <form>
      <kpzi-checkbox-group
        label="Notifications"
        name="notice"
        helper="Choose notifications"
        select-all
        required
      >
        <kpzi-checkbox value="email" checked>
          Email
        </kpzi-checkbox>
        <kpzi-checkbox value="sms">SMS</kpzi-checkbox>
        <kpzi-checkbox name="other" value="disabled" checked disabled>
          Unavailable
        </kpzi-checkbox>
      </kpzi-checkbox-group>
    </form>
  ),
  play: async ({ canvasElement, userEvent }) => {
    const group = KpziCheckboxGroupObject.get(canvasElement, 'Notifications', { user: userEvent });
    const email = group.option('Email');
    const sms = group.option('SMS');
    const unavailable = group.option('Unavailable');
    const form = group.host.form!;
    const onInput = fn();
    const onChange = fn();
    group.host.addEventListener('input', () => {
      onInput(email.isChecked, sms.isChecked);
    });
    group.host.addEventListener('change', () => {
      onChange(email.isChecked, sms.isChecked);
    });
    await expect(group.isMixed).toBe(true);
    await expect(group.parent.getAttribute('aria-checked')).toBe('mixed');
    await expect(group.parent.hasAttribute('aria-controls')).toBe(false);
    await expect(group.description).toBe('Choose notifications');
    await expect(group.legendColor).toBe(
      tokenColor(group.host, '--kpzi-checkbox-group-legend-text'),
    );
    await expect([...new FormData(form).entries()]).toEqual([['notice', 'email']]);
    await group.clickSelectAll();
    await expect(email.isChecked).toBe(true);
    await expect(sms.isChecked).toBe(true);
    await expect(unavailable.isChecked).toBe(true);
    await expect(group.isChecked).toBe(true);
    await expect(group.parent.hasAttribute('aria-checked')).toBe(false);
    await expect(onInput).toHaveBeenLastCalledWith(true, true);
    await expect(onChange).toHaveBeenLastCalledWith(true, true);
    await expect([...new FormData(form).entries()]).toEqual([
      ['notice', 'email'],
      ['notice', 'sms'],
    ]);
    await group.clickSelectAll();
    await expect(email.isChecked).toBe(false);
    await expect(sms.isChecked).toBe(false);
    await expect(unavailable.isChecked).toBe(true);
    await expect(group.host.validity.valueMissing).toBe(true);
    await group.clickSelectAll();
    await sms.focus();
    await expect(sms.isFocused).toBe(true);
    await sms.pressSpace();
    await expect(sms.isFocused).toBe(true);
    await expect(group.isMixed).toBe(true);
    await email.click();
    await expect(group.host.validity.valueMissing).toBe(true);
    form.reset();
    await waitFor(() => expect(group.isMixed).toBe(true));
    await expect(email.isChecked).toBe(true);
    await expect(sms.isChecked).toBe(false);
  },
};
export const SelectionLight = inTheme('light', selection);
export const SelectionDark = inTheme('dark', selection);

const limits: Story = {
  render: () => (
    <kpzi-checkbox-group
      label="Topics"
      min={2}
      max={2}
      min-message="Choose two"
      max-message="Only two"
      select-all
    >
      <kpzi-checkbox>One</kpzi-checkbox>
      <kpzi-checkbox>Two</kpzi-checkbox>
      <kpzi-checkbox>Three</kpzi-checkbox>
    </kpzi-checkbox-group>
  ),
  play: async ({ canvasElement, userEvent }) => {
    const group = KpziCheckboxGroupObject.get(canvasElement, 'Topics', { user: userEvent });
    await expect(group.host.validationMessage).toBe('Choose two');
    group.focusSelectAll();
    await expect(group.isFocused).toBe(true);
    await group.pressSpace();
    await expect(group.isFocused).toBe(true);
    await expect(group.host.validationMessage).toBe('Only two');
    await group.option('Three').click();
    await expect(group.host.checkValidity()).toBe(true);
    group.host.error = 'Fix the choices';
    await expect(group.option('One').isInvalid).toBe(true);
    await expect(group.description).toBe('Fix the choices');
    group.host.disabled = true;
    await expect(group.option('One').isDisabled).toBe(true);
  },
};
export const LimitsLight = inTheme('light', limits);
export const LimitsDark = inTheme('dark', limits);

const dynamic: Story = {
  render: () => (
    <form>
      <kpzi-checkbox-group label="Channels" name="channel" required select-all>
        <kpzi-checkbox value="email" checked>
          Email
        </kpzi-checkbox>
        <kpzi-checkbox name="custom" value="sms" checked>
          SMS
        </kpzi-checkbox>
      </kpzi-checkbox-group>
    </form>
  ),
  play: async ({ canvasElement, userEvent }) => {
    const group = KpziCheckboxGroupObject.get(canvasElement, 'Channels', { user: userEvent });
    const form = group.host.form!;
    const sms = group.option('SMS');
    await expect([...new FormData(form).entries()]).toEqual([
      ['channel', 'email'],
      ['custom', 'sms'],
    ]);
    group.host.name = 'contact';
    await expect([...new FormData(form).entries()]).toEqual([
      ['contact', 'email'],
      ['custom', 'sms'],
    ]);
    sms.host.disabled = true;
    await expect([...new FormData(form).entries()]).toEqual([['contact', 'email']]);
    await expect(group.isChecked).toBe(true);
    group.addOption('Post', 'post');
    await waitFor(() => expect(group.isMixed).toBe(true));
    await group.clickSelectAll();
    await expect(group.option('Post').isChecked).toBe(true);
    await expect(sms.isChecked).toBe(true);
    group.host.disabled = true;
    await expect([...new FormData(form).entries()]).toEqual([]);
    await expect(group.option('Email').isDisabled).toBe(true);
    await expect(group.option('Email').host.willValidate).toBe(false);
    group.host.disabled = false;
    await expect(group.option('Email').isDisabled).toBe(false);
    await expect(sms.isDisabled).toBe(true);
    group.removeOption('Post');
    await waitFor(() => expect(group.isChecked).toBe(true));
  },
};
export const DynamicLight = inTheme('light', dynamic);
export const DynamicDark = inTheme('dark', dynamic);

const disabledGroup: Story = {
  render: () => (
    <form>
      <style>{`kpzi-checkbox:state(disabled) { outline-style: solid; outline-width: var(--kpzi-border-width-thin); outline-color: var(--kpzi-checkbox-disabled); }`}</style>
      <kpzi-checkbox-group label="Delivery" name="delivery" select-all>
        <kpzi-checkbox value="email" checked>
          Email
        </kpzi-checkbox>
        <kpzi-checkbox value="post" checked disabled>
          Post
        </kpzi-checkbox>
        <kpzi-checkbox value="sms" required>
          SMS
        </kpzi-checkbox>
      </kpzi-checkbox-group>
      <button type="button" className="kpzi-button">
        Other control
      </button>
    </form>
  ),
  play: async ({ canvasElement, userEvent }) => {
    const group = KpziCheckboxGroupObject.get(canvasElement, 'Delivery', { user: userEvent });
    const email = group.option('Email');
    const post = group.option('Post');
    const sms = group.option('SMS');
    const form = group.host.form!;
    await expect(form.checkValidity()).toBe(false);
    await expect([...new FormData(form).entries()]).toEqual([['delivery', 'email']]);
    await email.focus();
    await expect(email.isFocused).toBe(true);

    group.host.disabled = true;
    await userEvent.click(canvasElement.querySelector('button')!);
    await email.focus();
    await expect(email.isFocused).toBe(false);
    await email.click();
    await expect(email.isChecked).toBe(true);
    await expect(email.input.matches(':disabled')).toBe(true);
    await expect(email.host.matches(':disabled')).toBe(false);
    await expect(email.host.matches(':enabled')).toBe(true);
    await expect(email.host.matches(':valid')).toBe(true);
    await expect(email.host.matches(':state(disabled)')).toBe(true);
    await expect(email.hostOutlineStyle).toBe('solid');
    await expect(email.host.disabled).toBe(false);
    await expect(post.host.disabled).toBe(true);
    await expect(sms.host.willValidate).toBe(false);
    await expect(form.checkValidity()).toBe(true);
    await expect([...new FormData(form).entries()]).toEqual([]);
    const disabledColor = tokenColor(email.host, '--kpzi-checkbox-disabled');
    await waitFor(() => expect(email.boxColor).toBe(disabledColor));

    email.host.disabled = true;
    post.host.disabled = false;
    await expect(email.isDisabled).toBe(true);
    await expect(post.isDisabled).toBe(true);
    group.host.disabled = false;
    await expect(email.host.disabled).toBe(true);
    await expect(email.isDisabled).toBe(true);
    await expect(email.host.matches(':state(disabled)')).toBe(true);
    await expect(email.hostOutlineStyle).toBe('solid');
    await expect(post.host.disabled).toBe(false);
    await expect(post.isDisabled).toBe(false);
    await expect(post.host.matches(':state(disabled)')).toBe(false);
    await expect(post.hostOutlineStyle).toBe('none');
    await expect(sms.host.willValidate).toBe(true);
    await expect(form.checkValidity()).toBe(false);
    await expect([...new FormData(form).entries()]).toEqual([['delivery', 'post']]);
    await post.focus();
    await expect(post.isFocused).toBe(true);
    await email.focus();
    await expect(email.isFocused).toBe(false);
  },
};
export const DisabledGroupLight = inTheme('light', disabledGroup);
export const DisabledGroupDark = inTheme('dark', disabledGroup);

const disabledGroupValidation: Story = {
  render: () => (
    <form>
      <kpzi-checkbox-group label="Preferences">
        <kpzi-checkbox required>Email</kpzi-checkbox>
        <kpzi-checkbox error="Review this option">SMS</kpzi-checkbox>
        <kpzi-checkbox disabled error="Review this later">
          Post
        </kpzi-checkbox>
      </kpzi-checkbox-group>
    </form>
  ),
  play: async ({ canvasElement, userEvent }) => {
    const group = KpziCheckboxGroupObject.get(canvasElement, 'Preferences', { user: userEvent });
    const required = group.option('Email');
    const error = group.option('SMS');
    const individuallyDisabled = group.option('Post');
    const form = group.host.form!;
    const submitted = fn();
    const invalid = fn();
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      submitted();
    });

    await expect(form.checkValidity()).toBe(false);
    await expect(required.validity.valueMissing).toBe(true);
    await expect(error.validity.customError).toBe(true);
    required.host.addEventListener('invalid', () => {
      invalid();
    });
    error.host.addEventListener('invalid', () => {
      invalid();
    });

    group.host.disabled = true;
    await expect(required.host.disabled).toBe(false);
    await expect(error.host.error).toBe('Review this option');
    await expect(individuallyDisabled.host.disabled).toBe(true);
    await expect(individuallyDisabled.host.error).toBe('Review this later');
    error.host.error = 'Changed while disabled';
    individuallyDisabled.host.error = 'Changed for later';
    await expect(form.checkValidity()).toBe(true);
    form.requestSubmit();
    await expect(submitted).toHaveBeenCalledTimes(1);
    await expect(invalid).not.toHaveBeenCalled();

    group.host.disabled = false;
    await expect(required.validity.valueMissing).toBe(true);
    await expect(error.validity.customError).toBe(true);
    await expect(error.host.error).toBe('Changed while disabled');
    await expect(individuallyDisabled.host.disabled).toBe(true);
    await expect(individuallyDisabled.host.error).toBe('Changed for later');

    error.host.error = '';
    await expect(form.checkValidity()).toBe(false);
    form.requestSubmit();
    await expect(submitted).toHaveBeenCalledTimes(1);

    error.host.error = 'Changed while disabled';
    await required.click();
    await expect(required.isFocused).toBe(true);
    await expect(form.checkValidity()).toBe(false);
    form.requestSubmit();
    await expect(submitted).toHaveBeenCalledTimes(1);

    error.host.error = '';
    await expect(form.checkValidity()).toBe(true);
    form.requestSubmit();
    await expect(submitted).toHaveBeenCalledTimes(2);

    individuallyDisabled.host.disabled = false;
    await expect(individuallyDisabled.validity.customError).toBe(true);
    await expect(form.checkValidity()).toBe(false);
    form.requestSubmit();
    await expect(submitted).toHaveBeenCalledTimes(2);
    individuallyDisabled.host.error = '';
    await expect(form.checkValidity()).toBe(true);
    form.requestSubmit();
    await expect(submitted).toHaveBeenCalledTimes(3);
  },
};
export const DisabledGroupValidationLight = inTheme('light', disabledGroupValidation);
export const DisabledGroupValidationDark = inTheme('dark', disabledGroupValidation);

const disabledAncestor: Story = {
  render: () => (
    <form>
      <fieldset disabled>
        <legend>Unavailable preferences</legend>
        <kpzi-checkbox-group label="Channels" name="channel" required select-all>
          <kpzi-checkbox value="email" checked required>
            Email
          </kpzi-checkbox>
          <kpzi-checkbox value="sms" disabled>
            SMS
          </kpzi-checkbox>
        </kpzi-checkbox-group>
      </fieldset>
    </form>
  ),
  play: async ({ canvasElement, userEvent }) => {
    const group = KpziCheckboxGroupObject.get(canvasElement, 'Channels', { user: userEvent });
    const fieldset = group.host.closest('fieldset')!;
    const form = group.host.form!;
    await expect(group.parent.disabled).toBe(true);
    await expect(group.option('Email').isDisabled).toBe(true);
    await expect(group.option('Email').host.matches(':disabled')).toBe(true);
    await expect(group.option('Email').host.matches(':state(disabled)')).toBe(true);
    await expect(group.host.willValidate).toBe(false);
    await expect(form.checkValidity()).toBe(true);
    await expect([...new FormData(form).entries()]).toEqual([]);
    fieldset.disabled = false;
    await expect(group.option('Email').isDisabled).toBe(false);
    await expect(group.option('SMS').isDisabled).toBe(true);
    await expect([...new FormData(form).entries()]).toEqual([['channel', 'email']]);
  },
};
export const DisabledAncestorLight = inTheme('light', disabledAncestor);
export const DisabledAncestorDark = inTheme('dark', disabledAncestor);
