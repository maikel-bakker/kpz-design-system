import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useRef } from 'react';
import './index';
import type {} from './jsx';
import type { KpziSearch } from './kpzi-search';

const demoSuggestions = [
  { value: 'button', label: 'Button' },
  { value: 'text-field', label: 'Text field' },
  { value: 'tooltip', label: 'Tooltip' },
];

function SearchWithSuggestions() {
  const ref = useRef<KpziSearch>(null);
  useEffect(() => {
    if (ref.current) ref.current.suggestions = demoSuggestions;
  }, []);
  return <kpzi-search ref={ref} label="Search components" placeholder="Search components" />;
}
const meta: Meta = { title: 'Components/Search', parameters: { layout: 'padded' } };
export default meta;
type Story = StoryObj;
export const Playground: Story = {
  render: () => <SearchWithSuggestions />,
};
export const Empty: Story = {
  render: () => (
    <kpzi-search label="Search the documentation" placeholder="Search the documentation" />
  ),
};
export const NoSuggestions: Story = {
  render: () => <kpzi-search label="Search the documentation" value="unknown query" />,
};
export const LongQuery: Story = {
  render: () => (
    <kpzi-search
      label="Search the documentation"
      value="How do I build an accessible component with suggestions?"
    />
  ),
};
export const HtmlCss: Story = {
  name: 'HTML/CSS',
  render: () => (
    <form className="kpzi-search" role="search" action="/search">
      <span className="kpzi-search__icon" aria-hidden="true">
        ⌕
      </span>
      <input
        className="kpzi-search__input"
        type="search"
        name="q"
        aria-label="Search components"
        placeholder="Search components"
      />
    </form>
  ),
};
export const Disabled: Story = {
  render: () => <kpzi-search label="Search components" placeholder="Search components" disabled />,
};
export const Themes: Story = {
  render: () => (
    <div className="sb-row">
      <section data-kpzi-theme="light" className="sb-column">
        <kpzi-search label="Search components" placeholder="Search components" />
      </section>
      <section data-kpzi-theme="dark" className="sb-column">
        <kpzi-search label="Search components" placeholder="Search components" />
      </section>
    </div>
  ),
};
export const RTL: Story = {
  parameters: { globals: { kpziDirection: 'rtl' } },
  render: () => <kpzi-search label="بحث المكونات" placeholder="ابحث عن مكوّن" />,
};
