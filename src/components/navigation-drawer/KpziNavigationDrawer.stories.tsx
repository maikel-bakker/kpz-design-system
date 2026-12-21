import type { Meta, StoryObj } from '@storybook/react-vite';
import './index';
import type {} from './jsx';
import '../navigation';
import '../../icons/home';
import '../../icons/home-filled';
import '../../icons/person';
import '../../icons/person-filled';
import '../../icons/settings';
import '../../icons/settings-filled';

const meta: Meta = {
  title: 'Components/Navigation drawer',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'A navigation landmark for apps with more destinations than a navigation bar or rail can hold. Standard mode is always visible; modal mode is pending the shared modal surface decision in #189.',
      },
    },
  },
};
export default meta;
type Story = StoryObj;

const Destinations = () => (
  <>
    <kpzi-navigation-item drawer value="home" href="#home" label="Home" icon="home" />
    <kpzi-navigation-item
      drawer
      value="people"
      href="#people"
      label="People"
      icon="person"
      badge="3"
      badge-label="3 new"
    />
    <kpzi-navigation-item
      drawer
      value="settings"
      href="#settings"
      label="Settings"
      icon="settings"
    />
  </>
);

export const Standard: Story = {
  render: () => (
    <div style={{ display: 'flex', blockSize: '460px', background: 'var(--kpzi-color-canvas)' }}>
      <kpzi-navigation-drawer label="Main navigation" mode="standard">
        <span slot="heading">Workspace</span>
        <Destinations />
      </kpzi-navigation-drawer>
      <main style={{ padding: 'var(--kpzi-space-8)', color: 'var(--kpzi-color-text)' }}>
        <h1 style={{ marginBlockStart: 0 }}>Inbox</h1>
        <p>The drawer stays in the layout at the inline start.</p>
      </main>
    </div>
  ),
};

export const Sections: Story = {
  render: () => (
    <div style={{ blockSize: '460px', background: 'var(--kpzi-color-canvas)' }}>
      <kpzi-navigation-drawer label="Main navigation" mode="standard">
        <span slot="heading">Workspace</span>
        <Destinations />
        <hr className="kpzi-navigation-drawer__divider" />
        <span slot="heading">Support</span>
        <kpzi-navigation-item
          drawer
          value="help"
          href="#help"
          label="Help centre"
          icon="settings"
        />
      </kpzi-navigation-drawer>
    </div>
  ),
};

export const HtmlCss: Story = {
  name: 'HTML/CSS',
  render: () => (
    <nav
      className="kpzi-navigation-drawer"
      aria-label="Main navigation"
      style={{ blockSize: '460px' }}
    >
      <h2 className="kpzi-navigation-drawer__heading">Workspace</h2>
      <div className="kpzi-navigation-drawer__list">
        <a
          className="kpzi-navigation__item kpzi-navigation__item--drawer"
          href="#home"
          aria-current="page"
        >
          <span className="kpzi-navigation__indicator">
            <kpzi-icon name="home-filled" />
          </span>
          <span className="kpzi-navigation__label">Home</span>
        </a>
        <a className="kpzi-navigation__item kpzi-navigation__item--drawer" href="#people">
          <span className="kpzi-navigation__indicator">
            <kpzi-icon name="person" />
          </span>
          <span className="kpzi-navigation__label">People</span>
          <span className="kpzi-navigation__badge-label">, 3 new</span>
        </a>
      </div>
    </nav>
  ),
};

export const Themes: Story = {
  name: 'Light and dark',
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--kpzi-space-6)', padding: 'var(--kpzi-space-6)' }}>
      {(['light', 'dark'] as const).map((theme) => (
        <section
          key={theme}
          data-kpzi-theme={theme}
          style={{ blockSize: '460px', background: 'var(--kpzi-color-canvas)' }}
        >
          <kpzi-navigation-drawer label={`${theme} navigation`} mode="standard">
            <span slot="heading">{theme === 'light' ? 'Light theme' : 'Dark theme'}</span>
            <Destinations />
          </kpzi-navigation-drawer>
        </section>
      ))}
    </div>
  ),
};

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar" style={{ blockSize: '460px', background: 'var(--kpzi-color-canvas)' }}>
      <kpzi-navigation-drawer label="التنقل الرئيسي" mode="standard">
        <span slot="heading">مساحة العمل</span>
        <kpzi-navigation-item drawer value="home" href="#home" label="الرئيسية" icon="home" />
        <kpzi-navigation-item
          drawer
          value="people"
          href="#people"
          label="الأشخاص"
          icon="person"
          badge="3"
          badge-label="جديد"
        />
        <kpzi-navigation-item
          drawer
          value="settings"
          href="#settings"
          label="الإعدادات"
          icon="settings"
        />
      </kpzi-navigation-drawer>
    </div>
  ),
};

export const ModalBlocker: Story = {
  name: 'Modal (blocked by #189)',
  parameters: {
    docs: {
      description: {
        story:
          'Modal focus, Escape, scrim and scroll-lock behavior must wait for the shared modal surface decision #189.',
      },
    },
  },
  render: () => (
    <div style={{ padding: 'var(--kpzi-space-6)', color: 'var(--kpzi-color-text)' }}>
      Modal mode is intentionally not enabled until the shared modal surface contract is resolved.
    </div>
  ),
};
