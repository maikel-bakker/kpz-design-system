import type { Meta, StoryObj } from '@storybook/react-vite';
import './index';
import type {} from './jsx';

const destinations = (
  <>
    <kpzi-navigation-item
      value="home"
      href="#home"
      label="Home"
      icon="home"
      icon-active="home-filled"
    />
    <kpzi-navigation-item
      value="people"
      href="#people"
      label="People"
      icon="person"
      icon-active="person-filled"
      badge="3"
      badge-label="3 new"
    />
    <kpzi-navigation-item
      value="settings"
      href="#settings"
      label="Settings"
      icon="settings"
      icon-active="settings-filled"
    />
  </>
);

const meta: Meta = {
  title: 'Components/Navigation',
  parameters: { layout: 'fullscreen' },
};
export default meta;
type Story = StoryObj;

export const Bar: Story = {
  render: () => (
    <kpzi-navigation label="Main navigation" layout="bar" value="home">
      {destinations}
    </kpzi-navigation>
  ),
};

export const Rail: Story = {
  render: () => (
    <div style={{ minBlockSize: '420px' }}>
      <kpzi-navigation label="Main navigation" layout="rail" value="people">
        <kpzi-icon slot="leading" name="add" label="Create" />
        {destinations}
      </kpzi-navigation>
    </div>
  ),
};

export const Auto: Story = {
  render: () => (
    <div
      style={{
        display: 'grid',
        gap: 'var(--kpzi-space-6)',
        gridTemplateColumns: 'minmax(280px, 1fr) minmax(600px, 2fr)',
        padding: 'var(--kpzi-space-6)',
      }}
    >
      <kpzi-navigation label="Compact navigation" layout="auto" value="home">
        {destinations}
      </kpzi-navigation>
      <kpzi-navigation label="Expanded navigation" layout="auto" value="people">
        <kpzi-icon slot="leading" name="add" label="Create" />
        {destinations}
      </kpzi-navigation>
    </div>
  ),
};

export const HtmlCss: Story = {
  name: 'HTML/CSS',
  render: () => (
    <nav className="kpzi-navigation kpzi-navigation--bar" aria-label="Main navigation">
      <div className="kpzi-navigation__list">
        <a className="kpzi-navigation__item" href="#home" aria-current="page">
          <span className="kpzi-navigation__indicator">
            <span className="kpzi-navigation__badge" hidden />
          </span>
          <span className="kpzi-navigation__label">Home</span>
        </a>
        <a className="kpzi-navigation__item" href="#people">
          <span className="kpzi-navigation__indicator">
            <span className="kpzi-navigation__badge">3</span>
          </span>
          <span className="kpzi-navigation__label">People</span>
        </a>
        <a className="kpzi-navigation__item" href="#settings">
          <span className="kpzi-navigation__indicator" />
          <span className="kpzi-navigation__label">Settings</span>
        </a>
      </div>
    </nav>
  ),
};
