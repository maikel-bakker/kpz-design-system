import type { Meta, StoryObj } from '@storybook/react-vite';
import '../../icons/add';
import '../../icons/close';
import '../../icons/edit';
import '../../icons/person';
import '../../icons/settings';
import '../fab/index';
import type {} from '../fab/jsx';
import '../icon/index';
import type {} from '../icon/jsx';
import './index';
import type {} from './jsx';

interface FabMenuArgs {
  open: boolean;
}

const meta: Meta<FabMenuArgs> = {
  title: 'Components/Fab menu',
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          '`<kpzi-fab-menu>` expands a floating action button into a short menu of related primary actions.',
      },
    },
  },
  argTypes: { open: { control: 'boolean' } },
  args: { open: false },
};

export default meta;
type Story = StoryObj<FabMenuArgs>;

const stageStyle = {
  display: 'flex',
  minBlockSize: '400px',
  boxSizing: 'border-box' as const,
  minInlineSize: 'min(360px, 100vi - 2rem)',
  alignItems: 'flex-end',
  justifyContent: 'flex-end',
  padding: 'var(--kpzi-space-8)',
};

function PlainHtmlMenu() {
  return (
    <div className="kpzi-fab-menu" role="menu" aria-label="Create">
      <button className="kpzi-fab-menu__item" type="button" role="menuitem">
        <span className="kpzi-fab-menu__label">New message</span>
        <span className="kpzi-fab-menu__icon" aria-hidden="true">
          <kpzi-icon name="edit" />
        </span>
      </button>
      <button className="kpzi-fab-menu__item" type="button" role="menuitem">
        <span className="kpzi-fab-menu__label">New group</span>
        <span className="kpzi-fab-menu__icon" aria-hidden="true">
          <kpzi-icon name="person" />
        </span>
      </button>
      <button className="kpzi-fab-menu__item" type="button" role="menuitem">
        <span className="kpzi-fab-menu__label">New channel</span>
        <span className="kpzi-fab-menu__icon" aria-hidden="true">
          <kpzi-icon name="add" />
        </span>
      </button>
    </div>
  );
}

function PlainHtmlSpecimen() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
      <PlainHtmlMenu />
      <button
        className="kpzi-fab"
        type="button"
        aria-label="Create"
        aria-haspopup="menu"
        aria-expanded="true"
      >
        <span className="kpzi-fab__icon" aria-hidden="true">
          <kpzi-icon name="close" />
        </span>
      </button>
    </div>
  );
}

function ThreeActions({ open }: { open?: boolean }) {
  return (
    <div style={stageStyle}>
      <kpzi-fab-menu open={open || undefined}>
        <kpzi-fab slot="trigger" label="Create" icon="add" />
        <kpzi-fab-menu-item icon="edit">New message</kpzi-fab-menu-item>
        <kpzi-fab-menu-item icon="person">New group</kpzi-fab-menu-item>
        <kpzi-fab-menu-item icon="add">New channel</kpzi-fab-menu-item>
      </kpzi-fab-menu>
    </div>
  );
}

export const Playground: Story = {
  render: ({ open }) => <ThreeActions open={open} />,
};

export const SixActions: Story = {
  name: 'Six actions',
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={stageStyle}>
      <kpzi-fab-menu open>
        <kpzi-fab slot="trigger" label="Create" icon="add" />
        <kpzi-fab-menu-item icon="edit">New message</kpzi-fab-menu-item>
        <kpzi-fab-menu-item icon="person">New group</kpzi-fab-menu-item>
        <kpzi-fab-menu-item icon="add">New channel</kpzi-fab-menu-item>
        <kpzi-fab-menu-item icon="settings">New workspace</kpzi-fab-menu-item>
        <kpzi-fab-menu-item icon="edit">New draft</kpzi-fab-menu-item>
        <kpzi-fab-menu-item icon="person">Invite a collaborator</kpzi-fab-menu-item>
      </kpzi-fab-menu>
    </div>
  ),
};

export const LongLabels: Story = {
  name: 'Long labels',
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={stageStyle}>
      <kpzi-fab-menu open>
        <kpzi-fab slot="trigger" label="Create" icon="add" />
        <kpzi-fab-menu-item icon="edit">
          Start a new message with your project team
        </kpzi-fab-menu-item>
        <kpzi-fab-menu-item icon="person">
          Create a group for the people you work with most
        </kpzi-fab-menu-item>
        <kpzi-fab-menu-item icon="add">Create a new public channel</kpzi-fab-menu-item>
      </kpzi-fab-menu>
    </div>
  ),
};

export const HtmlCss: Story = {
  name: 'HTML/CSS',
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={stageStyle}>
      <PlainHtmlSpecimen />
    </div>
  ),
};

export const LayerComparison: Story = {
  name: 'HTML/CSS and Web Component',
  parameters: { controls: { disable: true }, layout: 'padded' },
  render: () => (
    <div className="sb-row" style={{ alignItems: 'flex-start' }}>
      <section className="sb-column">
        <strong>Web Component</strong>
        <div style={stageStyle}>
          <kpzi-fab-menu open>
            <kpzi-fab slot="trigger" label="Create" icon="add" />
            <kpzi-fab-menu-item icon="edit">New message</kpzi-fab-menu-item>
            <kpzi-fab-menu-item icon="person">New group</kpzi-fab-menu-item>
            <kpzi-fab-menu-item icon="add">New channel</kpzi-fab-menu-item>
          </kpzi-fab-menu>
        </div>
      </section>
      <section className="sb-column">
        <strong>HTML/CSS</strong>
        <div style={stageStyle}>
          <PlainHtmlSpecimen />
        </div>
      </section>
    </div>
  ),
};

export const Themes: Story = {
  name: 'Light and dark',
  parameters: { controls: { disable: true }, layout: 'padded' },
  render: () => (
    <div className="sb-row" style={{ alignItems: 'stretch' }}>
      {(['light', 'dark'] as const).map((theme) => (
        <section
          key={theme}
          data-kpzi-theme={theme}
          className="sb-column"
          style={{
            minBlockSize: 400,
            alignItems: 'flex-end',
            justifyContent: 'flex-end',
            // The stage inside brings its own inline padding.
            paddingBlock: 'var(--kpzi-space-8)',
            borderRadius: 'var(--kpzi-radius-lg)',
            background: 'var(--kpzi-color-canvas)',
            color: 'var(--kpzi-color-text)',
          }}
        >
          <strong>{theme}</strong>
          <ThreeActions open />
        </section>
      ))}
    </div>
  ),
};

export const RightToLeft: Story = {
  name: 'Right to left',
  parameters: { controls: { disable: true }, direction: 'rtl' },
  render: () => (
    <div dir="rtl" style={stageStyle}>
      <kpzi-fab-menu open>
        <kpzi-fab slot="trigger" label="إنشاء" icon="add" />
        <kpzi-fab-menu-item icon="edit">رسالة جديدة</kpzi-fab-menu-item>
        <kpzi-fab-menu-item icon="person">مجموعة جديدة</kpzi-fab-menu-item>
        <kpzi-fab-menu-item icon="add">قناة جديدة</kpzi-fab-menu-item>
      </kpzi-fab-menu>
    </div>
  ),
};

export const ReducedMotion: Story = {
  name: 'Reduced motion',
  parameters: { controls: { disable: true } },
  render: () => <ThreeActions open />,
};

export const ForcedColors: Story = {
  name: 'Forced colors',
  parameters: { controls: { disable: true }, forcedColors: 'active' },
  render: () => <ThreeActions open />,
};
