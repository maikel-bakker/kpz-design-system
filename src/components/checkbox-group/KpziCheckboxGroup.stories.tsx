import type { Meta, StoryObj } from '@storybook/react-vite';
import './index';
import type {} from './jsx';
import type {} from '../checkbox/jsx';

const meta: Meta = {
  title: 'Components/Checkbox group',
  parameters: { docs: { description: { component: 'Choose any number of related options.' } } },
};
export default meta;
type Story = StoryObj;

export const Playground: Story = {
  render: () => (
    <kpzi-checkbox-group
      label="Notifications"
      name="notice"
      helper="Choose the updates you want."
      select-all
    >
      <kpzi-checkbox value="email" checked>
        Email updates
      </kpzi-checkbox>
      <kpzi-checkbox value="sms">Text messages</kpzi-checkbox>
      <kpzi-checkbox value="post" disabled>
        Post (unavailable)
      </kpzi-checkbox>
    </kpzi-checkbox-group>
  ),
};

function NativeExample() {
  return (
    <fieldset className="kpzi-checkbox-group" aria-describedby="html-help">
      <legend className="kpzi-checkbox-group__legend">Notifications</legend>
      <label className="kpzi-checkbox">
        <input
          type="checkbox"
          className="kpzi-checkbox__input"
          name="notice"
          value="email"
          defaultChecked
        />
        <span className="kpzi-checkbox__label">Email updates</span>
      </label>
      <label className="kpzi-checkbox">
        <input type="checkbox" className="kpzi-checkbox__input" name="notice" value="sms" />
        <span className="kpzi-checkbox__label">Text messages</span>
      </label>
      <div className="kpzi-checkbox-group__helper" id="html-help">
        Choose the updates you want.
      </div>
    </fieldset>
  );
}

export const HtmlCss: Story = {
  name: 'HTML/CSS',
  render: () => <NativeExample />,
};

export const Comparison: Story = {
  name: 'HTML/CSS and Web Component',
  render: () => (
    <div className="sb-row" style={{ alignItems: 'start', flexWrap: 'wrap' }}>
      <section>
        <h2>HTML/CSS</h2>
        <NativeExample />
      </section>
      <section>
        <h2>Web Component</h2>
        <kpzi-checkbox-group
          label="Notifications"
          name="notice"
          helper="Choose the updates you want."
        >
          <kpzi-checkbox value="email" checked>
            Email updates
          </kpzi-checkbox>
          <kpzi-checkbox value="sms">Text messages</kpzi-checkbox>
        </kpzi-checkbox-group>
      </section>
    </div>
  ),
};

export const SelectAllStates: Story = {
  name: 'Select all states',
  render: () => (
    <div className="sb-row" style={{ alignItems: 'start', flexWrap: 'wrap' }}>
      <kpzi-checkbox-group label="None selected" select-all>
        <kpzi-checkbox>Email</kpzi-checkbox>
        <kpzi-checkbox>SMS</kpzi-checkbox>
      </kpzi-checkbox-group>
      <kpzi-checkbox-group label="Some selected" select-all>
        <kpzi-checkbox checked>Email</kpzi-checkbox>
        <kpzi-checkbox>SMS</kpzi-checkbox>
      </kpzi-checkbox-group>
      <kpzi-checkbox-group label="All selected" select-all>
        <kpzi-checkbox checked>Email</kpzi-checkbox>
        <kpzi-checkbox checked>SMS</kpzi-checkbox>
      </kpzi-checkbox-group>
    </div>
  ),
};

export const Horizontal: Story = {
  render: () => (
    <kpzi-checkbox-group label="Days" orientation="horizontal">
      <kpzi-checkbox>Monday</kpzi-checkbox>
      <kpzi-checkbox>Tuesday</kpzi-checkbox>
      <kpzi-checkbox>Wednesday</kpzi-checkbox>
    </kpzi-checkbox-group>
  ),
};
export const Error: Story = {
  render: () => (
    <kpzi-checkbox-group label="Topics" error="Choose at least one topic." required>
      <kpzi-checkbox>News</kpzi-checkbox>
      <kpzi-checkbox>Events</kpzi-checkbox>
    </kpzi-checkbox-group>
  ),
};
export const Disabled: Story = {
  render: () => (
    <kpzi-checkbox-group label="Topics" disabled select-all>
      <kpzi-checkbox checked>News</kpzi-checkbox>
      <kpzi-checkbox>Events</kpzi-checkbox>
    </kpzi-checkbox-group>
  ),
};
export const LongLabels: Story = {
  render: () => (
    <kpzi-checkbox-group label="Which of these longer notifications would you like to receive?">
      <kpzi-checkbox>
        Important updates about changes to your account and its security settings
      </kpzi-checkbox>
      <kpzi-checkbox>Occasional news about upcoming events and activities</kpzi-checkbox>
    </kpzi-checkbox-group>
  ),
};
export const Form: Story = {
  render: () => (
    <form>
      <kpzi-checkbox-group label="Updates" name="updates" required min={1} max={2} select-all>
        <kpzi-checkbox value="email" checked>
          Email
        </kpzi-checkbox>
        <kpzi-checkbox value="sms">SMS</kpzi-checkbox>
      </kpzi-checkbox-group>
      <button type="submit" className="kpzi-button kpzi-button--primary">
        Save
      </button>
      <button type="reset" className="kpzi-button">
        Reset
      </button>
    </form>
  ),
};
export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <kpzi-checkbox-group
        label="الإشعارات"
        name="notifications"
        orientation="horizontal"
        select-all
        select-all-label="تحديد الكل"
      >
        <kpzi-checkbox value="email">البريد الإلكتروني</kpzi-checkbox>
        <kpzi-checkbox value="sms">الرسائل النصية</kpzi-checkbox>
      </kpzi-checkbox-group>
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
          style={{ background: 'var(--kpzi-color-canvas)', padding: 'var(--kpzi-space-6)' }}
        >
          <kpzi-checkbox-group label="Notifications" select-all>
            <kpzi-checkbox checked>Email</kpzi-checkbox>
            <kpzi-checkbox>SMS</kpzi-checkbox>
          </kpzi-checkbox-group>
        </section>
      ))}
    </div>
  ),
};
