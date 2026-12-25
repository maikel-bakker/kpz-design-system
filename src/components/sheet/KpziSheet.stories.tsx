import type { Meta, StoryObj } from '@storybook/react-vite';
import './index';
import type {} from './jsx';
import type { KpziSheet, KpziSheetSide } from './kpzi-sheet';
import { SHEET_SIDES } from './kpzi-sheet.css';

interface SheetArgs {
  side: KpziSheetSide;
  standard: boolean;
  headline: string;
}

const meta: Meta<SheetArgs> = {
  title: 'Components/Sheet',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          '`<kpzi-sheet>` shows supplementary content from the bottom (a bottom sheet) or the inline end (a side sheet) of the screen: modal over the page, or standard beside the content.',
      },
    },
  },
  argTypes: {
    side: { control: 'inline-radio', options: [...SHEET_SIDES] },
    standard: { control: 'boolean' },
    headline: { control: 'text' },
  },
  args: { side: 'block-end', standard: false, headline: 'Share this photo' },
};
export default meta;
type Story = StoryObj<SheetArgs>;

const show = (id: string) => (document.getElementById(id) as KpziSheet | null)?.show();
const hide = (id: string) => (document.getElementById(id) as KpziSheet | null)?.hide();

const ShareActions = ({ id }: { id: string }) => (
  <div className="sb-column" style={{ alignItems: 'stretch' }}>
    <p style={{ margin: 0 }}>Anyone with the link can view this photo.</p>
    <button type="button" className="kpzi-button">
      Copy link
    </button>
    <button type="button" className="kpzi-button kpzi-button--tertiary" onClick={() => hide(id)}>
      Done
    </button>
  </div>
);

/** The Web Component with every control. The button opens it; Escape or the scrim closes it. */
export const Playground: Story = {
  render: ({ side, standard, headline }) => (
    <div style={{ display: 'flex', minBlockSize: 420, padding: 'var(--kpzi-space-6)' }}>
      <div style={{ flex: 1 }}>
        <button type="button" className="kpzi-button" onClick={() => show('sb-sheet-playground')}>
          Share
        </button>
      </div>
      <kpzi-sheet
        id="sb-sheet-playground"
        side={side}
        standard={standard || undefined}
        headline={headline}
      >
        <ShareActions id="sb-sheet-playground" />
      </kpzi-sheet>
    </div>
  ),
};

/** An open modal bottom sheet, for review and screenshots. */
export const BottomSheetOpen: Story = {
  name: 'Bottom sheet (open)',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ minBlockSize: 480, padding: 'var(--kpzi-space-6)' }}>
      <p>Photos from the weekend trip.</p>
      <kpzi-sheet id="sb-sheet-bottom" open headline="Share this photo">
        <ShareActions id="sb-sheet-bottom" />
      </kpzi-sheet>
    </div>
  ),
};

const Playlist = ({ id }: { id: string }) => (
  <div className="sb-column" style={{ alignItems: 'stretch' }}>
    <button type="button" className="kpzi-button kpzi-button--tertiary" onClick={() => hide(id)}>
      Close
    </button>
    {Array.from({ length: 24 }, (_, index) => (
      <p key={index} style={{ margin: 0 }}>
        {index + 1}. Track title
      </p>
    ))}
  </div>
);

/** With `detents` the sheet rests at half or at full height; drag it, or press the handle. */
export const Detents: Story = {
  name: 'Half and full height',
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ minBlockSize: 420, padding: 'var(--kpzi-space-6)' }}>
      <button type="button" className="kpzi-button" onClick={() => show('sb-sheet-detents')}>
        Show playlist
      </button>
      <kpzi-sheet id="sb-sheet-detents" detents headline="Up next">
        <Playlist id="sb-sheet-detents" />
      </kpzi-sheet>
    </div>
  ),
};

/** An open modal side sheet at the inline end, for review and screenshots. */
export const SideSheetOpen: Story = {
  name: 'Side sheet (open)',
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ minBlockSize: 480, padding: 'var(--kpzi-space-6)' }}>
      <p>142 products</p>
      <kpzi-sheet id="sb-sheet-side" side="inline-end" open headline="Filters">
        <div className="sb-column" style={{ alignItems: 'start' }}>
          <label>
            <input type="checkbox" defaultChecked /> In stock
          </label>
          <label>
            <input type="checkbox" /> Free delivery
          </label>
          <button type="button" className="kpzi-button" onClick={() => hide('sb-sheet-side')}>
            Show 142 results
          </button>
        </div>
      </kpzi-sheet>
    </div>
  ),
};

/** A standard side sheet stays in the page flow beside the content: no scrim, no focus change. */
export const Standard: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'flex', minBlockSize: 420 }}>
      <main style={{ flex: 1, padding: 'var(--kpzi-space-6)' }}>
        <h2 style={{ marginBlockStart: 0 }}>Quarterly report</h2>
        <p>Revenue grew in every region this quarter.</p>
      </main>
      <kpzi-sheet side="inline-end" standard open headline="Details">
        Last edited today by the finance team.
      </kpzi-sheet>
    </div>
  ),
};

/** The HTML/CSS layer: a standard sheet as a plain `<aside>`, beside the Web Component. */
export const HtmlCss: Story = {
  name: 'HTML/CSS',
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--kpzi-space-6)', minBlockSize: 320 }}>
      <aside
        className="kpzi-sheet kpzi-sheet--inline-end kpzi-sheet--standard"
        aria-labelledby="sb-sheet-html-title"
      >
        <h2 className="kpzi-sheet__headline" id="sb-sheet-html-title">
          Details (HTML/CSS)
        </h2>
        <div className="kpzi-sheet__content">Plain native HTML and CSS.</div>
      </aside>
      <kpzi-sheet side="inline-end" standard open headline="Details (Web Component)">
        The same classes in the shadow root.
      </kpzi-sheet>
    </div>
  ),
};

/** Both themes side by side, on standard sheets. `data-kpzi-theme` scopes a theme to a section. */
export const Themes: Story = {
  name: 'Light and dark',
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
      {(['light', 'dark'] as const).map((theme) => (
        <section
          key={theme}
          data-kpzi-theme={theme}
          style={{
            display: 'flex',
            minBlockSize: 320,
            background: 'var(--kpzi-color-canvas)',
            color: 'var(--kpzi-color-text)',
          }}
        >
          <p style={{ flex: 1, padding: 'var(--kpzi-space-4)' }}>Content</p>
          <kpzi-sheet side="inline-end" standard open headline={`Details (${theme})`}>
            Sheet text in the {theme} theme.
          </kpzi-sheet>
        </section>
      ))}
    </div>
  ),
};

/** Right-to-left the side sheet sits at the left edge, its inline end. */
export const RTL: Story = {
  name: 'Right-to-left',
  parameters: { controls: { disable: true } },
  render: () => (
    <div dir="rtl" lang="ar" style={{ display: 'flex', minBlockSize: 420 }}>
      <main style={{ flex: 1, padding: 'var(--kpzi-space-6)' }}>المحتوى الرئيسي</main>
      <kpzi-sheet side="inline-end" standard open headline="التصفية">
        خيارات التصفية للمنتجات.
      </kpzi-sheet>
    </div>
  ),
};
