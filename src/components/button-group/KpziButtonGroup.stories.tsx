import type { Meta, StoryObj } from '@storybook/react-vite';
import '../button';
import '../icon-button';
import '../icon';
import '../../icons/favorite';
import '../../icons/settings';
import '../../icons/home';
import './index';
import type {} from '../button/jsx';
import type {} from '../icon-button/jsx';
import type {} from '../icon/jsx';
import type {} from './jsx';

const meta: Meta = {
  title: 'Components/Button group',
  parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj;

const media = (
  <>
    <kpzi-button>Back</kpzi-button>
    <kpzi-button variant="primary">Play</kpzi-button>
    <kpzi-button>Next</kpzi-button>
  </>
);

export const Playground: Story = {
  render: () => <kpzi-button-group label="Media controls">{media}</kpzi-button-group>,
};

export const Connected: Story = {
  render: () => (
    <kpzi-button-group label="Media controls" connected>
      {media}
    </kpzi-button-group>
  ),
};

export const IndependentToggles: Story = {
  render: () => (
    <kpzi-button-group label="Text formatting" connected>
      <kpzi-icon-button label="Bold" toggle variant="tonal">
        <strong aria-hidden="true">B</strong>
      </kpzi-icon-button>
      <kpzi-icon-button label="Italic" toggle variant="tonal">
        <em aria-hidden="true">I</em>
      </kpzi-icon-button>
      <kpzi-icon-button label="Underline" toggle variant="tonal">
        <span aria-hidden="true" style={{ textDecoration: 'underline' }}>
          U
        </span>
      </kpzi-icon-button>
    </kpzi-button-group>
  ),
};

export const IconActions: Story = {
  render: () => (
    <kpzi-button-group label="Quick actions">
      <kpzi-icon-button label="Add to favourites" variant="tonal">
        <kpzi-icon name="favorite" />
      </kpzi-icon-button>
      <kpzi-icon-button label="Open home" variant="tonal">
        <kpzi-icon name="home" />
      </kpzi-icon-button>
      <kpzi-icon-button label="Open settings" variant="tonal">
        <kpzi-icon name="settings" />
      </kpzi-icon-button>
    </kpzi-button-group>
  ),
};

export const SizesAndDisabled: Story = {
  render: () => (
    <div className="sb-column">
      <kpzi-button-group label="Small actions">
        <kpzi-button size="sm">Back</kpzi-button>
        <kpzi-button size="sm" disabled>
          Play
        </kpzi-button>
        <kpzi-button size="sm">Next</kpzi-button>
      </kpzi-button-group>
      <kpzi-button-group label="Default actions" connected>
        {media}
      </kpzi-button-group>
    </div>
  ),
};

export const HtmlCss: Story = {
  name: 'HTML/CSS',
  render: () => (
    <div
      className="kpzi-button-group kpzi-button-group--connected"
      role="group"
      aria-label="Media controls"
    >
      <button className="kpzi-button" type="button" tabIndex={0}>
        Back
      </button>
      <button className="kpzi-button kpzi-button--primary" type="button" tabIndex={0}>
        Play
      </button>
      <button className="kpzi-button" type="button" tabIndex={0}>
        Next
      </button>
    </div>
  ),
};

export const Themes: Story = {
  name: 'Light and dark',
  render: () => (
    <div className="sb-row">
      {(['light', 'dark'] as const).map((theme) => (
        <section
          key={theme}
          data-kpzi-theme={theme}
          className="sb-column"
          style={{
            padding: 'var(--kpzi-space-6)',
            background: 'var(--kpzi-color-canvas)',
            color: 'var(--kpzi-color-text)',
          }}
        >
          <kpzi-button-group label="Media controls" connected>
            {media}
          </kpzi-button-group>
          <div
            className="kpzi-button-group kpzi-button-group--connected"
            role="group"
            aria-label="Plain media controls"
          >
            <button type="button" className="kpzi-button" tabIndex={0}>
              Back
            </button>
            <button type="button" className="kpzi-button kpzi-button--primary" tabIndex={0}>
              Play
            </button>
            <button type="button" className="kpzi-button" tabIndex={0}>
              Next
            </button>
          </div>
        </section>
      ))}
    </div>
  ),
};

/** Related actions, independent toggles and native HTML, for visual review in either direction. */
export const VisualReview: Story = {
  name: 'Visual review',
  render: () => (
    <div
      className="sb-column"
      style={{
        alignItems: 'start',
        gap: 'var(--kpzi-space-6)',
        padding: 'var(--kpzi-space-6)',
        background: 'var(--kpzi-color-canvas)',
        color: 'var(--kpzi-color-text)',
      }}
    >
      <div className="sb-column">
        <p style={{ margin: 0 }}>Standard actions</p>
        <kpzi-button-group label="Media controls">{media}</kpzi-button-group>
      </div>
      <div className="sb-column">
        <p style={{ margin: 0 }}>Connected actions</p>
        <kpzi-button-group label="Connected media controls" connected>
          {media}
        </kpzi-button-group>
      </div>
      <div className="sb-column">
        <p style={{ margin: 0 }}>Independent icon toggles</p>
        <kpzi-button-group label="Text formatting" connected>
          <kpzi-icon-button label="Bold" toggle selected variant="tonal">
            <strong aria-hidden="true">B</strong>
          </kpzi-icon-button>
          <kpzi-icon-button label="Italic" toggle variant="tonal">
            <em aria-hidden="true">I</em>
          </kpzi-icon-button>
          <kpzi-icon-button label="Underline" toggle variant="tonal">
            <span aria-hidden="true" style={{ textDecoration: 'underline' }}>
              U
            </span>
          </kpzi-icon-button>
        </kpzi-button-group>
      </div>
      <div className="sb-column">
        <p style={{ margin: 0 }}>Small actions, disabled child</p>
        <kpzi-button-group label="Small media controls">
          <kpzi-button size="sm">Back</kpzi-button>
          <kpzi-button size="sm" disabled>
            Play
          </kpzi-button>
          <kpzi-button size="sm">Next</kpzi-button>
        </kpzi-button-group>
      </div>
      <div className="sb-column">
        <p style={{ margin: 0 }}>Native HTML/CSS, standard</p>
        <div
          className="kpzi-button-group"
          role="group"
          aria-label="Plain standard media controls"
          style={{ justifySelf: 'start' }}
        >
          <button type="button" className="kpzi-button" tabIndex={0}>
            Back
          </button>
          <button type="button" className="kpzi-button kpzi-button--primary" tabIndex={0}>
            Play
          </button>
          <button type="button" className="kpzi-button" tabIndex={0}>
            Next
          </button>
        </div>
      </div>
      <div className="sb-column">
        <p style={{ margin: 0 }}>Native HTML/CSS, connected</p>
        <div
          className="kpzi-button-group kpzi-button-group--connected"
          role="group"
          aria-label="Plain media controls"
        >
          <button type="button" className="kpzi-button" tabIndex={0}>
            Back
          </button>
          <button type="button" className="kpzi-button kpzi-button--primary" tabIndex={0}>
            Play
          </button>
          <button type="button" className="kpzi-button" tabIndex={0}>
            Next
          </button>
        </div>
      </div>
    </div>
  ),
};
