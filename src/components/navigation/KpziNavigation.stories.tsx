import type { Meta, StoryObj } from '@storybook/react-vite';
import './index';
import type {} from './jsx';
import '../icon/index';
import type {} from '../icon/jsx';
import '../icon-button/index';
import type {} from '../icon-button/jsx';
import '../../icons/home';
import '../../icons/home-filled';
import '../../icons/person';
import '../../icons/person-filled';
import '../../icons/settings';
import '../../icons/settings-filled';
import '../../icons/favorite';
import '../../icons/favorite-filled';
import '../../icons/search';
import '../../icons/menu';

const meta: Meta = {
  title: 'Components/Navigation',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          '`<kpzi-navigation>` switches between 3 to 7 top-level destinations: a bar on compact windows, a rail on medium and larger ones.',
      },
    },
  },
};
export default meta;
type Story = StoryObj;

const Destinations = ({ count = 3 }: { count?: 3 | 4 | 5 }) => (
  <>
    <kpzi-navigation-item value="home" href="#home" label="Home" icon="home" />
    <kpzi-navigation-item
      value="people"
      href="#people"
      label="People"
      icon="person"
      badge="3"
      badge-label="3 new"
    />
    {count >= 4 && (
      <kpzi-navigation-item
        value="saved"
        href="#saved"
        label="Saved"
        icon="favorite"
        badge="dot"
        badge-label="new items"
      />
    )}
    {count >= 5 && (
      <kpzi-navigation-item value="search" href="#search" label="Search" icon="search" />
    )}
    <kpzi-navigation-item value="settings" href="#settings" label="Settings" icon="settings" />
  </>
);

const RailMenu = () => (
  <kpzi-icon-button slot="leading" label="Open menu">
    <kpzi-icon name="menu" />
  </kpzi-icon-button>
);

/** Bars with three, four and five destinations: a count badge, a dot badge, the active pill. */
export const Bar: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--kpzi-space-6)', maxInlineSize: '420px' }}>
      <kpzi-navigation label="Main" layout="bar" value="home">
        <Destinations count={3} />
      </kpzi-navigation>
      <kpzi-navigation label="Main, four destinations" layout="bar" value="people">
        <Destinations count={4} />
      </kpzi-navigation>
      <kpzi-navigation label="Main, five destinations" layout="bar" value="settings">
        <Destinations count={5} />
      </kpzi-navigation>
    </div>
  ),
};

/** A rail with a menu button above the destinations. */
export const Rail: Story = {
  render: () => (
    <div style={{ blockSize: '460px', inlineSize: 'fit-content' }}>
      <kpzi-navigation label="Main" layout="rail" value="people" style={{ blockSize: '100%' }}>
        <RailMenu />
        <Destinations count={4} />
      </kpzi-navigation>
    </div>
  ),
};

/** `layout="auto"`: a bar in a container narrower than 600px, a rail in a wider one. */
export const Auto: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--kpzi-space-6)', padding: 'var(--kpzi-space-4)' }}>
      <div style={{ inlineSize: '360px' }}>
        <kpzi-navigation label="Main, compact" layout="auto" value="home">
          <RailMenu />
          <Destinations />
        </kpzi-navigation>
      </div>
      <div style={{ inlineSize: '640px', blockSize: '320px' }}>
        <kpzi-navigation
          label="Main, medium"
          layout="auto"
          value="people"
          style={{ blockSize: '100%' }}
        >
          <RailMenu />
          <Destinations />
        </kpzi-navigation>
      </div>
    </div>
  ),
};

/** Without `value`, no destination is marked as the current page. */
export const NoCurrentPage: Story = {
  render: () => (
    <div style={{ maxInlineSize: '420px' }}>
      <kpzi-navigation label="Main" layout="bar">
        <Destinations />
      </kpzi-navigation>
    </div>
  ),
};

/** The HTML/CSS layer on plain native elements: no JavaScript, no Web Component. */
export const HtmlCss: Story = {
  name: 'HTML/CSS',
  render: () => (
    <nav
      className="kpzi-navigation kpzi-navigation--bar"
      aria-label="Main"
      style={{ maxInlineSize: '420px' }}
    >
      <div className="kpzi-navigation__list">
        <a className="kpzi-navigation__item" href="#home" aria-current="page">
          <span className="kpzi-navigation__indicator">
            <kpzi-icon name="home-filled" />
          </span>
          <span className="kpzi-navigation__label">Home</span>
        </a>
        <a className="kpzi-navigation__item" href="#people">
          <span className="kpzi-navigation__indicator">
            <span className="kpzi-badge-anchor">
              <kpzi-icon name="person" />
              <span className="kpzi-badge" aria-hidden="true">
                3
              </span>
            </span>
          </span>
          <span className="kpzi-navigation__label">People</span>
          <span className="kpzi-navigation__badge-label">, 3 new</span>
        </a>
        <a className="kpzi-navigation__item" href="#settings">
          <span className="kpzi-navigation__indicator">
            <kpzi-icon name="settings" />
          </span>
          <span className="kpzi-navigation__label">Settings</span>
        </a>
      </div>
    </nav>
  ),
};

/** Both themes side by side. */
export const Themes: Story = {
  name: 'Light and dark',
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--kpzi-space-4)', padding: 'var(--kpzi-space-4)' }}>
      {(['light', 'dark'] as const).map((theme) => (
        <section
          key={theme}
          data-kpzi-theme={theme}
          style={{
            display: 'flex',
            gap: 'var(--kpzi-space-4)',
            alignItems: 'end',
            padding: 'var(--kpzi-space-4)',
            background: 'var(--kpzi-color-canvas)',
            color: 'var(--kpzi-color-text)',
          }}
        >
          <div style={{ blockSize: '360px' }}>
            <kpzi-navigation
              label={`Main, ${theme} rail`}
              layout="rail"
              value="people"
              style={{ blockSize: '100%' }}
            >
              <RailMenu />
              <Destinations count={4} />
            </kpzi-navigation>
          </div>
          <div style={{ inlineSize: '340px' }}>
            <kpzi-navigation label={`Main, ${theme} bar`} layout="bar" value="home">
              <Destinations count={4} />
            </kpzi-navigation>
          </div>
        </section>
      ))}
    </div>
  ),
};

/** Right-to-left: the rail sits on the right; the badge moves to the icon's left corner. */
export const RightToLeft: Story = {
  render: () => (
    <div
      dir="rtl"
      lang="ar"
      style={{ display: 'flex', gap: 'var(--kpzi-space-6)', alignItems: 'end' }}
    >
      <div style={{ blockSize: '360px' }}>
        <kpzi-navigation label="الرئيسية" layout="rail" value="home" style={{ blockSize: '100%' }}>
          <kpzi-navigation-item value="home" href="#home" label="الرئيسية" icon="home" />
          <kpzi-navigation-item
            value="people"
            href="#people"
            label="الأشخاص"
            icon="person"
            badge="3"
            badge-label="3 جديدة"
          />
          <kpzi-navigation-item
            value="settings"
            href="#settings"
            label="الإعدادات"
            icon="settings"
          />
        </kpzi-navigation>
      </div>
    </div>
  ),
};
