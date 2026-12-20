import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { KPZI_ICONS } from '../../icons/catalog';
import '../../icons/delete';
import '../../icons/download';
import '../../icons/edit';
import '../../icons/more-vert';
import '../../icons/open-in-new';
import '../button/index';
import type {} from '../button/jsx';
import '../icon/index';
import type {} from '../icon/jsx';
import { KPZI_ICON_VIEW_BOX } from '../icon/registry';
import '../icon-button/index';
import type {} from '../icon-button/jsx';
import './index';
import type {} from './jsx';
import { KPZI_MENU_DEFAULT_PLACEMENT, type KpziMenuPlacement } from './kpzi-menu';
import { MENU_PLACEMENTS } from './kpzi-menu.css';

interface MenuArgs {
  label: string;
  placement: KpziMenuPlacement;
  open: boolean;
}

const meta: Meta<MenuArgs> = {
  title: 'Components/Menu',
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          '`<kpzi-menu>`: a temporary list of actions or choices that opens from a button, such as an overflow ("More") menu, sort options or context actions. It follows the APG menu button pattern.',
      },
      story: { inline: false, iframeHeight: 360 },
    },
  },
  argTypes: {
    label: { control: 'text' },
    placement: { control: 'select', options: [...MENU_PLACEMENTS] },
    open: { control: 'boolean' },
  },
  args: {
    label: '',
    placement: KPZI_MENU_DEFAULT_PLACEMENT,
    open: false,
  },
};

export default meta;
type Story = StoryObj<MenuArgs>;

/** A Material Symbols icon as inline SVG, for the plain HTML specimens. */
function SvgIcon({ name }: { name: keyof typeof KPZI_ICONS }) {
  return (
    <svg viewBox={KPZI_ICON_VIEW_BOX} aria-hidden="true" focusable="false">
      <path d={KPZI_ICONS[name].path} />
    </svg>
  );
}

/** Room around a menu, so the open menu fits in the story canvas. */
function Stage({ children, minHeight = 320 }: { children: ReactNode; minHeight?: number }) {
  return (
    <div
      style={{
        minBlockSize: minHeight,
        minInlineSize: 360,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        gap: 'var(--kpzi-space-4)',
      }}
    >
      {children}
    </div>
  );
}

/** The Web Component with every control: a sort menu of radio items on a `<kpzi-button>`. */
export const Playground: Story = {
  render: ({ label, placement, open }) => (
    <Stage>
      <kpzi-menu label={label || undefined} placement={placement} open={open || undefined}>
        <kpzi-button slot="trigger">Sort</kpzi-button>
        <kpzi-menu-item type="radio" checked>
          Newest first
        </kpzi-menu-item>
        <kpzi-menu-item type="radio">Oldest first</kpzi-menu-item>
        <kpzi-menu-item type="radio">Name</kpzi-menu-item>
        <hr />
        <kpzi-menu-item type="checkbox" checked>
          Show archived
        </kpzi-menu-item>
      </kpzi-menu>
    </Stage>
  ),
};

/** An overflow ("More actions") menu on an icon button, with leading icons. */
export const Overflow: Story = {
  name: 'Overflow menu on an icon button',
  parameters: { controls: { disable: true } },
  render: () => (
    <Stage>
      <kpzi-menu>
        <kpzi-icon-button slot="trigger" label="More actions">
          <kpzi-icon name="more-vert"></kpzi-icon>
        </kpzi-icon-button>
        <kpzi-menu-item>
          <kpzi-icon slot="icon" name="edit"></kpzi-icon>
          Rename
        </kpzi-menu-item>
        <kpzi-menu-item>
          <kpzi-icon slot="icon" name="download"></kpzi-icon>
          Download
        </kpzi-menu-item>
        <kpzi-menu-item>
          <kpzi-icon slot="icon" name="open-in-new"></kpzi-icon>
          Open in new tab
        </kpzi-menu-item>
        <hr />
        <kpzi-menu-item>
          <kpzi-icon slot="icon" name="delete"></kpzi-icon>
          Delete
        </kpzi-menu-item>
      </kpzi-menu>
    </Stage>
  ),
};

/**
 * Radio items: one choice of a set. Items with the same `group` are exclusive; a divider separates
 * the two groups.
 */
export const SortRadio: Story = {
  name: 'Sort menu with radio items',
  parameters: { controls: { disable: true } },
  render: () => (
    <Stage minHeight={400}>
      <kpzi-menu open>
        <button slot="trigger" className="kpzi-button">
          Sort
        </button>
        <kpzi-menu-item type="radio" group="field" checked>
          Date modified
        </kpzi-menu-item>
        <kpzi-menu-item type="radio" group="field">
          Name
        </kpzi-menu-item>
        <kpzi-menu-item type="radio" group="field">
          Size
        </kpzi-menu-item>
        <hr />
        <kpzi-menu-item type="radio" group="order" checked>
          Ascending
        </kpzi-menu-item>
        <kpzi-menu-item type="radio" group="order">
          Descending
        </kpzi-menu-item>
      </kpzi-menu>
    </Stage>
  ),
};

/** Checkbox items toggle independently and keep the menu open. */
export const Checkboxes: Story = {
  name: 'Checkbox items',
  parameters: { controls: { disable: true } },
  render: () => (
    <Stage>
      <kpzi-menu open>
        <kpzi-button slot="trigger">View</kpzi-button>
        <kpzi-menu-item type="checkbox" checked>
          Show sidebar
        </kpzi-menu-item>
        <kpzi-menu-item type="checkbox">Show status bar</kpzi-menu-item>
        <kpzi-menu-item type="checkbox" checked>
          Word wrap
        </kpzi-menu-item>
      </kpzi-menu>
    </Stage>
  ),
};

/** Leading icons and trailing supporting text (keyboard shortcuts). */
export const IconsAndShortcuts: Story = {
  name: 'With icons and shortcuts',
  parameters: { controls: { disable: true } },
  render: () => (
    <Stage>
      <kpzi-menu open>
        <kpzi-button slot="trigger">Edit</kpzi-button>
        <kpzi-menu-item>
          <kpzi-icon slot="icon" name="edit"></kpzi-icon>
          Rename
          <span slot="supporting">F2</span>
        </kpzi-menu-item>
        <kpzi-menu-item>
          <kpzi-icon slot="icon" name="download"></kpzi-icon>
          Download
          <span slot="supporting">Ctrl+S</span>
        </kpzi-menu-item>
        <kpzi-menu-item>
          <kpzi-icon slot="icon" name="delete"></kpzi-icon>
          Delete
          <span slot="supporting">Del</span>
        </kpzi-menu-item>
      </kpzi-menu>
    </Stage>
  ),
};

/**
 * Disabled items stay visible and focusable (`aria-disabled`), so the arrow keys and typeahead
 * reach them, but they cannot be activated (#150).
 */
export const Disabled: Story = {
  name: 'Disabled items',
  parameters: { controls: { disable: true } },
  render: () => (
    <Stage>
      <kpzi-menu open>
        <kpzi-button slot="trigger">File</kpzi-button>
        <kpzi-menu-item>New file</kpzi-menu-item>
        <kpzi-menu-item disabled>Save (no changes)</kpzi-menu-item>
        <kpzi-menu-item>Save as…</kpzi-menu-item>
        <hr />
        <kpzi-menu-item type="checkbox" checked disabled>
          Auto-save (managed by your organisation)
        </kpzi-menu-item>
      </kpzi-menu>
    </Stage>
  ),
};

/** Long labels wrap inside the 280px maximum width; supporting text stays on one line. */
export const LongLabels: Story = {
  name: 'Long labels',
  parameters: { controls: { disable: true } },
  render: () => (
    <Stage minHeight={360}>
      <kpzi-menu open>
        <kpzi-button slot="trigger">Share</kpzi-button>
        <kpzi-menu-item>Copy a link that anyone in your organisation can open</kpzi-menu-item>
        <kpzi-menu-item>
          Send a copy by email to the people in this conversation
          <span slot="supporting">Ctrl+Shift+E</span>
        </kpzi-menu-item>
        <kpzi-menu-item>Unterhaltungsbenachrichtigungseinstellungen</kpzi-menu-item>
      </kpzi-menu>
    </Stage>
  ),
};

/**
 * `for` names the trigger by id instead of wrapping it, for a flex or grid row a wrapper would
 * break. The host itself becomes the popover.
 */
export const ForTrigger: Story = {
  name: 'Trigger named with for',
  parameters: { controls: { disable: true } },
  render: () => (
    <Stage>
      <div style={{ display: 'flex', gap: 'var(--kpzi-space-2)' }}>
        <kpzi-button>Back</kpzi-button>
        <button id="menu-for-trigger" className="kpzi-button">
          Export
        </button>
        <kpzi-menu for="menu-for-trigger" open>
          <kpzi-menu-item>PDF</kpzi-menu-item>
          <kpzi-menu-item>Word document</kpzi-menu-item>
          <kpzi-menu-item>Plain text</kpzi-menu-item>
        </kpzi-menu>
      </div>
    </Stage>
  ),
};

const EDGE_STYLE = {
  'top-start': { insetBlockStart: 8, insetInlineStart: 8 },
  'top-end': { insetBlockStart: 8, insetInlineEnd: 8 },
  'bottom-start': { insetBlockEnd: 8, insetInlineStart: 8 },
  'bottom-end': { insetBlockEnd: 8, insetInlineEnd: 8 },
} as const;

/**
 * A trigger near each corner of the viewport. Open each one: the menu flips to the side that fits
 * (above near the bottom, towards the start near the inline end).
 */
export const Edges: Story = {
  name: 'Near each viewport edge',
  parameters: { controls: { disable: true }, layout: 'fullscreen' },
  render: () => (
    <div style={{ position: 'relative', blockSize: '100vh' }}>
      {(Object.keys(EDGE_STYLE) as (keyof typeof EDGE_STYLE)[]).map((edge) => (
        <div key={edge} style={{ position: 'absolute', ...EDGE_STYLE[edge] }}>
          <kpzi-menu label={`Menu at ${edge}`}>
            <kpzi-button slot="trigger">{edge}</kpzi-button>
            <kpzi-menu-item>First action</kpzi-menu-item>
            <kpzi-menu-item>Second action</kpzi-menu-item>
            <kpzi-menu-item>Third action</kpzi-menu-item>
          </kpzi-menu>
        </div>
      ))}
    </div>
  ),
};

/**
 * The HTML/CSS layer on plain native elements: the same classes, no Web Component. Shown inline
 * here, without `popover`. The keyboard behaviour (roving focus, arrow keys, typeahead) needs
 * JavaScript: the Web Component, or your own.
 */
export const HtmlCss: Story = {
  name: 'HTML/CSS',
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="kpzi-menu" role="menu" aria-label="Sort">
      <button className="kpzi-menu__item" role="menuitemradio" aria-checked="true" tabIndex={-1}>
        Newest first
      </button>
      <button className="kpzi-menu__item" role="menuitemradio" aria-checked="false" tabIndex={-1}>
        Oldest first
      </button>
      <hr className="kpzi-menu__divider" />
      <button className="kpzi-menu__item" role="menuitem" tabIndex={-1}>
        <span className="kpzi-menu__icon">
          <SvgIcon name="edit" />
        </span>
        <span className="kpzi-menu__label">Rename</span>
        <span className="kpzi-menu__supporting">F2</span>
      </button>
      <button className="kpzi-menu__item" role="menuitem" aria-disabled="true">
        <span className="kpzi-menu__icon">
          <SvgIcon name="delete" />
        </span>
        <span className="kpzi-menu__label">Archive</span>
      </button>
    </div>
  ),
};

/**
 * Plain HTML and the Web Component side by side: they render the same. The plain popover opens
 * with `popovertarget` and is positioned by the page (CSS anchor positioning here).
 */
export const HtmlVsWebComponent: Story = {
  name: 'Plain HTML vs Web Component',
  parameters: { controls: { disable: true } },
  render: () => (
    <Stage>
      <button
        className="kpzi-button"
        aria-haspopup="menu"
        aria-expanded="false"
        aria-controls="menu-plain"
        popoverTarget="menu-plain"
        style={{ anchorName: '--menu-plain' }}
      >
        Plain HTML
      </button>
      <div
        className="kpzi-menu"
        id="menu-plain"
        popover="auto"
        role="menu"
        aria-label="Plain HTML"
        style={{
          positionAnchor: '--menu-plain',
          inset: 'auto',
          insetBlockStart: 'calc(anchor(end) + var(--kpzi-space-1))',
          insetInlineStart: 'anchor(start)',
        }}
      >
        <button className="kpzi-menu__item" role="menuitem" tabIndex={-1}>
          Rename
        </button>
        <button className="kpzi-menu__item" role="menuitem" tabIndex={-1}>
          Download
        </button>
      </div>
      <kpzi-menu>
        <kpzi-button slot="trigger">Web Component</kpzi-button>
        <kpzi-menu-item>Rename</kpzi-menu-item>
        <kpzi-menu-item>Download</kpzi-menu-item>
      </kpzi-menu>
    </Stage>
  ),
};

/**
 * Both themes side by side, on the static HTML/CSS layer (only one `auto` popover can be open at a
 * time). `data-kpzi-theme` scopes a theme to a section.
 */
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
          <div className="kpzi-menu" role="menu" aria-label={`Actions (${theme})`}>
            <button className="kpzi-menu__item" role="menuitem" tabIndex={-1}>
              <span className="kpzi-menu__icon">
                <SvgIcon name="edit" />
              </span>
              <span className="kpzi-menu__label">Rename</span>
              <span className="kpzi-menu__supporting">F2</span>
            </button>
            <button
              className="kpzi-menu__item"
              role="menuitemcheckbox"
              aria-checked="true"
              tabIndex={-1}
            >
              Show archived
            </button>
            <hr className="kpzi-menu__divider" />
            <button className="kpzi-menu__item" role="menuitem" aria-disabled="true">
              Archive
            </button>
          </div>
        </section>
      ))}
    </div>
  ),
};
