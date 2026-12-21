import type { Meta, StoryObj } from '@storybook/react-vite';
import './index';
import type {} from './jsx';

const meta: Meta = { title: 'Components/Sheet', parameters: { layout: 'fullscreen' } };
export default meta;
type Story = StoryObj;

export const Playground: Story = {
  render: () => (
    <div style={{ minHeight: '420px', padding: '24px' }}>
      <kpzi-sheet open headline="Share this item">
        <p>Choose where to share this item.</p>
        <button className="kpzi-button kpzi-button--tertiary">Copy link</button>
      </kpzi-sheet>
    </div>
  ),
};
export const SideSheet: Story = {
  render: () => (
    <div style={{ minHeight: '420px', padding: '24px' }}>
      <kpzi-sheet side="inline-end" open headline="Filters">
        <label>
          <input type="checkbox" /> In stock
        </label>
        <button className="kpzi-button kpzi-button--tertiary">Apply filters</button>
      </kpzi-sheet>
    </div>
  ),
};
export const Standard: Story = {
  render: () => (
    <div style={{ minHeight: '420px', padding: '24px' }}>
      <kpzi-sheet side="inline-end" modal={false} open headline="Details">
        This sheet stays in page flow and does not take focus.
      </kpzi-sheet>
    </div>
  ),
};
export const HtmlCss: Story = {
  name: 'HTML/CSS',
  render: () => (
    <dialog className="kpzi-sheet kpzi-sheet--block-end" open>
      <h2 className="kpzi-sheet__headline">Share this item</h2>
      <div className="kpzi-sheet__content">Plain native HTML and CSS.</div>
    </dialog>
  ),
};
export const RTL: Story = {
  render: () => (
    <div dir="rtl" style={{ minHeight: '420px', padding: '24px' }}>
      <kpzi-sheet side="inline-end" open headline="التصفية">
        محتوى الورقة من اليسار في الاتجاه من اليمين إلى اليسار.
      </kpzi-sheet>
    </div>
  ),
};
