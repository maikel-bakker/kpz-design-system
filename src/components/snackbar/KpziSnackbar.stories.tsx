import type { Meta, StoryObj } from '@storybook/react-vite';
import './index';
import type {} from './jsx';
import type { KpziSnackbarVariant } from './kpzi-snackbar';
import { SNACKBAR_VARIANTS } from './kpzi-snackbar.css';

interface SnackbarArgs {
  text: string;
  variant: KpziSnackbarVariant;
  actionLabel: string;
  closable: boolean;
  long: boolean;
}

const meta: Meta<SnackbarArgs> = {
  title: 'Components/Snackbar',
  parameters: {
    docs: {
      description: {
        component:
          '`<kpzi-snackbar>` gives brief, non-modal feedback about a completed process, with an optional action.',
      },
    },
  },
  argTypes: {
    text: { name: 'slot (text)', control: 'text' },
    variant: { control: 'inline-radio', options: [...SNACKBAR_VARIANTS] },
    actionLabel: { control: 'text' },
    closable: { control: 'boolean' },
    long: { control: 'boolean' },
  },
  args: {
    text: 'Snackbar content',
    variant: 'default',
    actionLabel: '',
    closable: false,
    long: false,
  },
};

export default meta;
type Story = StoryObj<SnackbarArgs>;

/** The Web Component with every control. */
export const Playground: Story = {
  render: ({ text, variant, actionLabel, closable, long }) => (
    <kpzi-snackbar
      open
      variant={variant}
      action-label={actionLabel}
      closable={closable}
      long={long}
      duration={0}
    >
      {text}
    </kpzi-snackbar>
  ),
};

/** The HTML/CSS layer on a plain native element: no JavaScript, no Web Component. */
export const HtmlCss: Story = {
  name: 'HTML/CSS',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="kpzi-snackbar">
      <p className="kpzi-snackbar__message">Photo deleted</p>
      <div className="kpzi-snackbar__actions">
        <button className="kpzi-snackbar__action" type="button">
          Undo
        </button>
        <button className="kpzi-snackbar__close" type="button" aria-label="Close">
          ×
        </button>
      </div>
    </div>
  ),
};

/** Both themes side by side. `data-kpzi-theme` scopes a theme to a section. */
export const Themes: Story = {
  name: 'Light and dark',
  parameters: { controls: { disable: true }, layout: 'padded' },
  render: ({ text }) => (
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
          <kpzi-snackbar open duration={0} action-label="Undo" closable>
            {text}
          </kpzi-snackbar>
          <div className="kpzi-snackbar">
            <p className="kpzi-snackbar__message">{text}</p>
            <div className="kpzi-snackbar__actions">
              <button className="kpzi-snackbar__action" type="button">
                Undo
              </button>
              <button className="kpzi-snackbar__close" type="button" aria-label="Close">
                ×
              </button>
            </div>
          </div>
        </section>
      ))}
    </div>
  ),
};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="sb-column" style={{ alignItems: 'flex-start' }}>
      <kpzi-snackbar open duration={0}>
        Message sent
      </kpzi-snackbar>
      <kpzi-snackbar open duration={0} action-label="Undo">
        Photo deleted
      </kpzi-snackbar>
      <kpzi-snackbar open duration={0} closable>
        Connection restored
      </kpzi-snackbar>
      <kpzi-snackbar open duration={0} action-label="Retry" closable long>
        We could not save your changes. Check your connection and try again.
      </kpzi-snackbar>
    </div>
  ),
};
