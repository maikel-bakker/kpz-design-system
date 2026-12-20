import type { ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import '../../icons/info';
import '../button/index';
import type {} from '../button/jsx';
import '../icon/index';
import type {} from '../icon/jsx';
import '../icon-button/index';
import type {} from '../icon-button/jsx';
import '../text-field/index';
import type {} from '../text-field/jsx';
import './index';
import type {} from './jsx';
import type { KpziPopoverPlacement } from './kpzi-popover';
import { POPOVER_PLACEMENTS } from './kpzi-popover.css';
import { KpziPopover as KpziPopoverReact } from './react';

interface PopoverArgs {
  heading: string;
  text: string;
  placement: KpziPopoverPlacement;
  actions: boolean;
}

const meta: Meta<PopoverArgs> = {
  title: 'Components/Popover',
  parameters: {
    docs: {
      description: {
        component:
          '`<kpzi-popover>`: a non-modal surface anchored to a trigger, for richer content than a tooltip: a short explanation with a link (a toggletip), or a small form or set of actions that does not justify a dialog. Opened by a click or keyboard activation of its trigger, never on hover.',
      },
    },
  },
  argTypes: {
    heading: { control: 'text' },
    text: { name: 'slot (body)', control: 'text' },
    placement: { control: 'select', options: [...POPOVER_PLACEMENTS] },
    actions: { name: 'slot (actions)', control: 'boolean' },
  },
  args: {
    heading: 'Shared drafts',
    text: 'Drafts in a shared folder are visible to everyone in the folder. Only you can send them.',
    placement: 'block-end-start',
    actions: true,
  },
};

export default meta;
type Story = StoryObj<PopoverArgs>;

/** A link that reads as one on surface-overlay in both themes (underlined, in the text colour). */
function Link({ children }: { children: ReactNode }) {
  return (
    <a href="#popover-help" style={{ color: 'inherit' }}>
      {children}
    </a>
  );
}

/** The Web Component with every control. The trigger is wrapped in `slot="trigger"`. */
export const Playground: Story = {
  render: ({ heading, text, placement, actions }) => (
    <kpzi-popover heading={heading} placement={placement}>
      <button slot="trigger" type="button" className="kpzi-button">
        What&apos;s this?
      </button>
      {text}
      {actions && (
        <kpzi-button slot="actions" variant="tertiary">
          Learn more
        </kpzi-button>
      )}
    </kpzi-popover>
  ),
};

/**
 * Open on load, for review and screenshots in each theme and direction (Storybook toolbar: Theme,
 * Direction). Opening on load does not move focus.
 */
export const Open: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ blockSize: '14rem', inlineSize: '22rem' }}>
      <kpzi-popover heading="Shared drafts" open>
        <button slot="trigger" type="button" className="kpzi-button">
          What&apos;s this?
        </button>
        <p>
          Drafts in a shared folder are visible to everyone in the folder. Only you can send them.{' '}
          <Link>About sharing</Link>
        </p>
        <kpzi-button slot="actions" variant="tertiary">
          Dismiss
        </kpzi-button>
        <kpzi-button slot="actions" variant="tertiary">
          Learn more
        </kpzi-button>
      </kpzi-popover>
    </div>
  ),
};

/**
 * A toggletip: an icon button next to a label opens a short explanation. The trigger is a native
 * `<button class="kpzi-icon-button">`, so it takes `aria-expanded` (#166).
 */
export const Toggletip: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--kpzi-space-1)' }}>
      <span style={{ font: 'var(--kpzi-type-label)' }}>Auto-archive</span>
      <kpzi-popover label="About auto-archive">
        <button
          slot="trigger"
          type="button"
          className="kpzi-icon-button"
          aria-label="About auto-archive"
        >
          <kpzi-icon name="info"></kpzi-icon>
        </button>
        Conversations with no new messages for 30 days move to the archive. You can still search
        them.
      </kpzi-popover>
    </div>
  ),
};

/** A heading, text and a link: focus moves to the link when it opens. */
export const WithLink: Story = {
  name: 'With a link',
  parameters: { controls: { disable: true } },
  render: () => (
    <kpzi-popover heading="Two-step verification">
      <button slot="trigger" type="button" className="kpzi-button kpzi-button--tertiary">
        Why do we ask?
      </button>
      <p>
        A code from your phone keeps your account safe even if someone learns your password.{' '}
        <Link>How it works</Link>
      </p>
    </kpzi-popover>
  ),
};

/** A small form with actions: a task too small for a dialog. */
export const WithActions: Story = {
  name: 'Small form with actions',
  parameters: { controls: { disable: true } },
  render: () => (
    <kpzi-popover heading="Rename board">
      <button slot="trigger" type="button" className="kpzi-button">
        Rename
      </button>
      <kpzi-text-field label="Board name" value="Q3 roadmap"></kpzi-text-field>
      <kpzi-button slot="actions" variant="tertiary">
        Cancel
      </kpzi-button>
      <kpzi-button slot="actions" variant="tertiary">
        Save
      </kpzi-button>
    </kpzi-popover>
  ),
};

/** A long heading and body wrap within the 320px maximum; the body scrolls only past the viewport. */
export const LongContent: Story = {
  name: 'Long content',
  parameters: { controls: { disable: true } },
  render: () => (
    <kpzi-popover heading="Why some of your scheduled messages were not delivered on time">
      <button slot="trigger" type="button" className="kpzi-button">
        Delivery details
      </button>
      <p>
        Scheduled messages are sent from our servers at the time you picked, in the time zone of
        your account. When a recipient&apos;s mail server is slow to accept messages, we retry for
        up to 72 hours before we give up.
      </p>
      <p>
        Messages to more than 500 recipients are sent in batches, so the last recipients can receive
        them up to an hour later. Unbreakable strings wrap too:
        https://example.com/a/very/long/link/that/does/not/break/on/its/own.
      </p>
      <kpzi-button slot="actions" variant="tertiary">
        Delivery settings
      </kpzi-button>
    </kpzi-popover>
  ),
};

/**
 * `for="<trigger id>"`: the trigger stays a direct child of the toolbar's flex row, and the
 * popover sits elsewhere in the same tree scope. The host itself becomes the popover.
 */
export const ForAttribute: Story = {
  name: 'Trigger named by for',
  parameters: { controls: { disable: true } },
  render: () => (
    <>
      <div
        role="toolbar"
        aria-label="Formatting"
        style={{
          display: 'flex',
          gap: 'var(--kpzi-space-2)',
          padding: 'var(--kpzi-space-2)',
          borderRadius: 'var(--kpzi-radius-md)',
          background: 'var(--kpzi-color-surface-raised)',
        }}
      >
        <button type="button" className="kpzi-button kpzi-button--tertiary">
          Bold
        </button>
        <button type="button" className="kpzi-button kpzi-button--tertiary">
          Italic
        </button>
        <button type="button" className="kpzi-button kpzi-button--tertiary" id="for-story-trigger">
          Text size
        </button>
      </div>
      <kpzi-popover heading="Text size" for="for-story-trigger" id="for-story-popover">
        Sizes follow the type scale, so headings and body text keep their proportions.
        <kpzi-button slot="actions" variant="tertiary">
          Reset
        </kpzi-button>
      </kpzi-popover>
    </>
  ),
};

/**
 * A `<kpzi-button>` trigger opens and closes the popover, but its expanded state is not exposed
 * yet: the host has no role and Button does not forward `aria-expanded` (#166).
 */
export const KpziButtonTrigger: Story = {
  name: 'KPZI button trigger',
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--kpzi-space-4)' }}>
      <kpzi-popover heading="Filters">
        <kpzi-button slot="trigger">Filters</kpzi-button>
        Filters apply to this view only.
      </kpzi-popover>
      <kpzi-popover label="About this report">
        <kpzi-icon-button slot="trigger" label="About this report">
          <kpzi-icon name="info"></kpzi-icon>
        </kpzi-icon-button>
        Figures update every night at 02:00 UTC.
      </kpzi-popover>
    </div>
  ),
};

/** Every placement. Open one to see where it sits; it flips when it would not fit. */
export const Placements: Story = {
  parameters: { controls: { disable: true }, layout: 'padded' },
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, max-content)',
        gap: 'var(--kpzi-space-6) var(--kpzi-space-10)',
        padding: 'var(--kpzi-space-10)',
        justifyContent: 'center',
      }}
    >
      {POPOVER_PLACEMENTS.map((placement) => (
        <kpzi-popover key={placement} label={`Placement ${placement}`} placement={placement}>
          <button slot="trigger" type="button" className="kpzi-button">
            {placement}
          </button>
          Placed {placement.replaceAll('-', ' ')}.
        </kpzi-popover>
      ))}
    </div>
  ),
};

/**
 * Triggers in each corner of the viewport. The default placement (below, start-aligned) flips
 * above at the bottom edge and to end-alignment at the inline-end edge.
 */
export const ViewportEdges: Story = {
  name: 'Near the viewport edges',
  parameters: { controls: { disable: true }, layout: 'fullscreen' },
  render: () => {
    const corner = (name: string, block: 'start' | 'end', inline: 'start' | 'end') => (
      <div
        key={name}
        style={{
          position: 'absolute',
          [block === 'start' ? 'insetBlockStart' : 'insetBlockEnd']: 'var(--kpzi-space-2)',
          [inline === 'start' ? 'insetInlineStart' : 'insetInlineEnd']: 'var(--kpzi-space-2)',
        }}
      >
        <kpzi-popover heading={name}>
          <button slot="trigger" type="button" className="kpzi-button">
            {name}
          </button>
          A popover near the {name.toLowerCase()} corner stays in the viewport.
        </kpzi-popover>
      </div>
    );
    return (
      <div style={{ position: 'relative', blockSize: '100vh' }}>
        {corner('Block start, inline start', 'start', 'start')}
        {corner('Block start, inline end', 'start', 'end')}
        {corner('Block end, inline start', 'end', 'start')}
        {corner('Block end, inline end', 'end', 'end')}
      </div>
    );
  },
};

/**
 * The HTML/CSS layer on a native popover: `popovertarget` opens and closes it with no JavaScript,
 * and the browser exposes the trigger's expanded state. The page anchors it with CSS anchor
 * positioning; without that the browser centres it.
 */
export const HtmlCss: Story = {
  name: 'HTML/CSS',
  parameters: { controls: { disable: true } },
  render: () => (
    <>
      <style>{`
        #html-css-trigger { anchor-name: --html-css-popover; }
        #html-css-popover {
          position-anchor: --html-css-popover;
          inset: auto;
          margin: 0;
          inset-block-start: calc(anchor(end) + var(--kpzi-space-1));
          inset-inline-start: anchor(start);
          position-try-fallbacks: flip-block, flip-inline;
        }
      `}</style>
      <button
        type="button"
        className="kpzi-button"
        id="html-css-trigger"
        popoverTarget="html-css-popover"
      >
        What&apos;s this?
      </button>
      <div
        className="kpzi-popover"
        id="html-css-popover"
        popover="auto"
        role="dialog"
        aria-labelledby="html-css-title"
      >
        <h2 className="kpzi-popover__heading" id="html-css-title">
          Shared drafts
        </h2>
        <div className="kpzi-popover__body">
          Drafts in a shared folder are visible to everyone in the folder. Only you can send them.
        </div>
        <div className="kpzi-popover__actions">
          <button type="button" className="kpzi-button kpzi-button--tertiary">
            Learn more
          </button>
        </div>
      </div>
    </>
  ),
};

/** The surface in both themes, side by side (static: the HTML/CSS layer without `popover`). */
export const Themes: Story = {
  name: 'Light and dark',
  parameters: { controls: { disable: true }, layout: 'padded' },
  render: () => (
    <div className="sb-row" style={{ alignItems: 'stretch' }}>
      {(['light', 'dark'] as const).map((theme) => (
        <section
          key={theme}
          data-kpzi-theme={theme}
          aria-label={`${theme} theme`}
          className="sb-column"
          style={{
            padding: 'var(--kpzi-space-6)',
            borderRadius: 'var(--kpzi-radius-lg)',
            border: 'var(--kpzi-border-width-thin) solid var(--kpzi-color-border)',
            background: 'var(--kpzi-color-canvas)',
            color: 'var(--kpzi-color-text)',
          }}
        >
          <div className="kpzi-popover" role="group" aria-labelledby={`themes-${theme}`}>
            <h2 className="kpzi-popover__heading" id={`themes-${theme}`}>
              Shared drafts ({theme})
            </h2>
            <div className="kpzi-popover__body">
              Drafts in a shared folder are visible to everyone in the folder.{' '}
              <Link>About sharing</Link>
            </div>
            <div className="kpzi-popover__actions">
              <button type="button" className="kpzi-button kpzi-button--tertiary">
                Learn more
              </button>
            </div>
          </div>
        </section>
      ))}
    </div>
  ),
};

/** The React adapter: the same element, with React props. */
export const ReactAdapter: Story = {
  name: 'React adapter',
  parameters: { controls: { disable: true } },
  render: () => (
    <KpziPopoverReact heading="Shared drafts">
      <button slot="trigger" type="button" className="kpzi-button">
        What&apos;s this?
      </button>
      Drafts in a shared folder are visible to everyone in the folder.
    </KpziPopoverReact>
  ),
};
