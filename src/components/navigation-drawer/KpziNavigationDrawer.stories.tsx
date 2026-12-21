import type { Meta, StoryObj } from '@storybook/react-vite';
import type { KpziNavigationDrawer } from './kpzi-navigation-drawer';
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
          'A navigation landmark for apps with more destinations than a navigation bar or rail can hold. It is standard, modal, or responsive auto mode.',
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
      <kpzi-navigation-drawer label="Main navigation" value="home">
        <h2 slot="heading">Workspace</h2>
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
      <kpzi-navigation-drawer label="Main navigation" value="help">
        <h2 slot="heading">Workspace</h2>
        <Destinations />
        <hr className="kpzi-navigation-drawer__divider" />
        {/* A section heading goes between destinations, without a slot. */}
        <h3>Support</h3>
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

export const HtmlCssModal: Story = {
  name: 'HTML/CSS modal',
  render: () => (
    <div style={{ minBlockSize: '460px', padding: 'var(--kpzi-space-6)' }}>
      <dialog
        open
        id="html-drawer"
        className="kpzi-navigation-drawer kpzi-navigation-drawer--modal"
        aria-label="Main navigation"
      >
        <nav className="kpzi-navigation-drawer__nav" aria-label="Main navigation">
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
            <a className="kpzi-navigation__item kpzi-navigation__item--drawer" href="#settings">
              <span className="kpzi-navigation__indicator">
                <kpzi-icon name="settings" />
              </span>
              <span className="kpzi-navigation__label">Settings</span>
            </a>
          </div>
        </nav>
      </dialog>
    </div>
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
          <kpzi-navigation-drawer label={`${theme} navigation`} value="home">
            <h2 slot="heading">{theme === 'light' ? 'Light theme' : 'Dark theme'}</h2>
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
      <kpzi-navigation-drawer label="التنقل الرئيسي" value="home">
        <h2 slot="heading">مساحة العمل</h2>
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

export const Modal: Story = {
  render: () => (
    <div style={{ minBlockSize: '460px', padding: 'var(--kpzi-space-6)' }}>
      <button
        type="button"
        className="kpzi-button"
        onClick={(event) => {
          const drawer = event.currentTarget.parentElement?.querySelector('kpzi-navigation-drawer');
          drawer?.show();
        }}
      >
        Open menu
      </button>
      <kpzi-navigation-drawer mode="modal" label="Main navigation" value="home">
        <h2 slot="heading">Workspace</h2>
        <Destinations />
      </kpzi-navigation-drawer>
    </div>
  ),
};

export const ModalRightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar" style={{ minBlockSize: '460px', padding: 'var(--kpzi-space-6)' }}>
      <button
        type="button"
        className="kpzi-button"
        onClick={(event) => {
          event.currentTarget.parentElement
            ?.querySelector<KpziNavigationDrawer>('kpzi-navigation-drawer')
            ?.show();
        }}
      >
        فتح القائمة
      </button>
      <kpzi-navigation-drawer mode="modal" label="التنقل الرئيسي" value="home">
        <h2 slot="heading">مساحة العمل</h2>
        <kpzi-navigation-item drawer value="home" href="#home" label="الرئيسية" icon="home" />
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

export const Auto: Story = {
  render: () => (
    <div style={{ inlineSize: '100%', blockSize: '460px' }}>
      <kpzi-navigation-drawer mode="auto" label="Responsive navigation" value="home">
        <h2 slot="heading">Workspace</h2>
        <Destinations />
      </kpzi-navigation-drawer>
    </div>
  ),
};

export const ForcedColors: Story = {
  render: () => (
    <div style={{ blockSize: '460px', forcedColorAdjust: 'none' }}>
      <kpzi-navigation-drawer mode="modal" open label="Main navigation" value="home">
        <h2 slot="heading">Workspace</h2>
        <Destinations />
        <hr />
        <h3>Support</h3>
      </kpzi-navigation-drawer>
    </div>
  ),
};
