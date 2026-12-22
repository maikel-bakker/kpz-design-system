import type { Meta, StoryObj } from '@storybook/react-vite';
import '../../icons/add';
import '../button/index';
import type {} from '../button/jsx';
import '../fab/index';
import type {} from '../fab/jsx';
import '../icon/index';
import type {} from '../icon/jsx';
import '../menu/index';
import type {} from '../menu/jsx';
import './index';
import type {} from './jsx';
import type { KpziToolbarOrientation, KpziToolbarVariant } from './kpzi-toolbar';

interface ToolbarArgs {
  label: string;
  variant: KpziToolbarVariant;
  orientation: KpziToolbarOrientation;
}

const meta: Meta<ToolbarArgs> = {
  title: 'Components/Toolbar',
  parameters: {
    docs: {
      description: {
        component:
          '`<kpzi-toolbar>` groups view actions behind one Tab stop and arrow-key navigation.',
      },
    },
  },
  argTypes: {
    label: { control: 'text' },
    variant: { control: 'inline-radio', options: ['docked', 'floating'] },
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
  },
  args: {
    label: 'Text formatting',
    variant: 'docked',
    orientation: 'horizontal',
  },
};

export default meta;
type Story = StoryObj<ToolbarArgs>;

const TextActions = () => (
  <>
    <button className="kpzi-button kpzi-button--tertiary" type="button" aria-pressed="false">
      Bold
    </button>
    <button className="kpzi-button kpzi-button--tertiary" type="button" aria-pressed="true">
      Italic
    </button>
    <button className="kpzi-button kpzi-button--tertiary" type="button" aria-pressed="false">
      Underline
    </button>
  </>
);

/** Web Component playground. */
export const Playground: Story = {
  render: ({ label, variant, orientation }) => (
    <kpzi-toolbar label={label} variant={variant} orientation={orientation}>
      <TextActions />
    </kpzi-toolbar>
  ),
};

/** Plain HTML and Web Component with equivalent controls and semantics. */
export const HtmlCss: Story = {
  name: 'HTML/CSS and Web Component',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column" style={{ alignItems: 'stretch' }}>
      <div className="kpzi-toolbar" role="toolbar" aria-label="Text formatting">
        <TextActions />
      </div>
      <kpzi-toolbar label="Text formatting">
        <TextActions />
      </kpzi-toolbar>
    </div>
  ),
};

/** A toolbar may include a named menu trigger; menu overflow behavior is not added here. */
export const TextFormattingWithMenu: Story = {
  render: () => (
    <kpzi-toolbar label="Text formatting">
      <TextActions />
      <hr className="kpzi-toolbar__divider" aria-orientation="vertical" />
      <kpzi-menu>
        <button slot="trigger" className="kpzi-button kpzi-button--tertiary" type="button">
          More formatting
        </button>
        <kpzi-menu-item>Clear formatting</kpzi-menu-item>
        <kpzi-menu-item>Insert link</kpzi-menu-item>
      </kpzi-menu>
    </kpzi-toolbar>
  ),
};

/** Media controls are actions, not navigation destinations. */
export const MediaControls: Story = {
  render: () => (
    <kpzi-toolbar label="Media controls" variant="floating">
      <button className="kpzi-button kpzi-button--tertiary" type="button">
        Previous
      </button>
      <button className="kpzi-button" type="button">
        Play
      </button>
      <button className="kpzi-button kpzi-button--tertiary" type="button">
        Next
      </button>
    </kpzi-toolbar>
  ),
};

/** Floating toolbar with a separately named, attached FAB action. */
export const FloatingWithFab: Story = {
  render: () => (
    <div className="sb-row" style={{ alignItems: 'center', gap: 'var(--kpzi-space-4)' }}>
      <kpzi-toolbar label="Image actions" variant="floating">
        <button className="kpzi-button kpzi-button--tertiary" type="button">
          Crop
        </button>
        <button className="kpzi-button kpzi-button--tertiary" type="button">
          Rotate
        </button>
        <kpzi-fab slot="fab" label="Add image" icon="add" size="medium" />
      </kpzi-toolbar>
    </div>
  ),
};

/** A vertical layout is supported for floating toolbars. */
export const VerticalFloating: Story = {
  render: () => (
    <kpzi-toolbar label="Map actions" variant="floating" orientation="vertical">
      <button className="kpzi-button kpzi-button--tertiary" type="button">
        Zoom in
      </button>
      <button className="kpzi-button kpzi-button--tertiary" type="button">
        Zoom out
      </button>
      <button className="kpzi-button kpzi-button--tertiary" type="button">
        Recenter
      </button>
    </kpzi-toolbar>
  ),
};

/** Native disabled controls stay disabled and are skipped per the documented toolbar exception. */
export const DisabledControls: Story = {
  render: () => (
    <kpzi-toolbar label="Document actions">
      <button className="kpzi-button" type="button">
        Save
      </button>
      <button className="kpzi-button" type="button" disabled>
        Publish
      </button>
      <kpzi-button disabled>Delete</kpzi-button>
      <button className="kpzi-button" type="button">
        Close
      </button>
    </kpzi-toolbar>
  ),
};

/** Light and dark themes side by side, including plain HTML and the Web Component. */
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
            padding: 'var(--kpzi-space-6)',
            borderRadius: 'var(--kpzi-radius-lg)',
            border: 'var(--kpzi-border-width-thin) solid var(--kpzi-color-border)',
            background: 'var(--kpzi-color-canvas)',
            color: 'var(--kpzi-color-text)',
          }}
        >
          <strong>{theme}</strong>
          <div className="kpzi-toolbar" role="toolbar" aria-label="Text formatting">
            <TextActions />
          </div>
          <kpzi-toolbar label="Text formatting" variant="floating">
            <TextActions />
          </kpzi-toolbar>
        </section>
      ))}
    </div>
  ),
};

/** Directional keyboard behavior follows the toolbar's computed direction. */
export const RightToLeft: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div dir="rtl" className="sb-column" style={{ alignItems: 'start' }}>
      <kpzi-toolbar label="تنسيق النص">
        <button className="kpzi-button kpzi-button--tertiary" type="button">
          غامق
        </button>
        <button className="kpzi-button kpzi-button--tertiary" type="button">
          مائل
        </button>
        <button className="kpzi-button kpzi-button--tertiary" type="button">
          تحته خط
        </button>
      </kpzi-toolbar>
    </div>
  ),
};

export const ForcedColors: Story = {
  parameters: { controls: { disable: true }, forcedColors: 'active' },
  render: () => (
    <kpzi-toolbar label="Text formatting" variant="floating">
      <button className="kpzi-button kpzi-button--tertiary" type="button">
        Bold
      </button>
      <button className="kpzi-button kpzi-button--tertiary" type="button">
        Italic
      </button>
    </kpzi-toolbar>
  ),
};
