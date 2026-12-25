import type { Meta, StoryObj } from '@storybook/react-vite';
import './index';
import type {} from './jsx';
import type { KpziCarouselVariant } from './kpzi-carousel';
import { CAROUSEL_VARIANTS } from './kpzi-carousel.css';

interface CarouselArgs {
  variant: KpziCarouselVariant;
  label: string;
  previousLabel: string;
  nextLabel: string;
}

const cards = [
  {
    title: 'Coastal trail',
    detail: 'A quiet path above the water',
    alt: 'A rocky coastline with a narrow trail above the sea',
    colors: ['#445E63', '#C9D7D1'],
  },
  {
    title: 'Mountain lake',
    detail: 'Early light on the water',
    alt: 'A still alpine lake reflecting a mountain ridge',
    colors: ['#5C6478', '#D6D9E1'],
  },
  {
    title: 'Old town',
    detail: 'Stone lanes and warm windows',
    alt: 'A sunlit street between old stone buildings',
    colors: ['#8C5D48', '#E7CDB6'],
  },
  {
    title: 'Desert garden',
    detail: 'Sculptural plants in the afternoon',
    alt: 'Tall desert plants against a pale sky',
    colors: ['#667653', '#D9D5B8'],
  },
  {
    title: 'Winter forest',
    detail: 'A footbridge through the trees',
    alt: 'Snow-covered trees beside a wooden footbridge',
    colors: ['#526A77', '#D7E0E2'],
  },
  {
    title: 'City market',
    detail: 'A lively morning in the square',
    alt: 'Market stalls and awnings in a city square',
    colors: ['#865C62', '#E8D0C6'],
  },
];

const imageSource = (first: string, second: string): string => {
  const image = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="${second}"/><stop offset="1" stop-color="${first}"/></linearGradient></defs><rect width="640" height="360" fill="url(%23a)"/><circle cx="470" cy="90" r="44" fill="${second}" fill-opacity=".72"/><path d="M0 280 150 140l120 100 115-125 255 185v60H0Z" fill="${first}" fill-opacity=".78"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(image)}`;
};

const item = (card: (typeof cards)[number], index: number, linked = false) => (
  <li
    key={`${card.title}-${index}`}
    className={`kpzi-carousel__item kpzi-carousel__item--${index === 0 ? 'large' : index === 1 ? 'medium' : 'small'}`}
  >
    <article className="kpzi-card kpzi-card--filled">
      <img
        src={imageSource(card.colors[0], card.colors[1])}
        alt={card.alt}
        style={{ display: 'block', inlineSize: '100%', aspectRatio: '16 / 9', objectFit: 'cover' }}
      />
      <h3 className="kpzi-card__headline">
        {linked ? (
          <a className="kpzi-card__link" href={`#carousel-item-${index + 1}`}>
            {card.title}
          </a>
        ) : (
          card.title
        )}
      </h3>
      <p className="kpzi-card__subhead">{card.detail}</p>
    </article>
  </li>
);

const meta: Meta<CarouselArgs> = {
  title: 'Components/Carousel',
  parameters: {
    docs: {
      description: {
        component:
          'A named region around a native horizontal list. It supports touch and keyboard scrolling, with previous and next buttons in the Web Component and no autoplay.',
      },
    },
  },
  argTypes: {
    variant: { control: 'inline-radio', options: [...CAROUSEL_VARIANTS] },
    label: { control: 'text' },
    previousLabel: { control: 'text' },
    nextLabel: { control: 'text' },
  },
  args: {
    variant: 'multi-browse',
    label: 'Featured places',
    previousLabel: 'Previous place',
    nextLabel: 'Next place',
  },
};

export default meta;
type Story = StoryObj<CarouselArgs>;

const frame = { inlineSize: 'min(100%, 56rem)' } as const;

const renderCarousel = ({ variant, label, previousLabel, nextLabel }: CarouselArgs) => (
  <div style={frame}>
    <kpzi-carousel
      variant={variant}
      label={label}
      previous-label={previousLabel}
      next-label={nextLabel}
    >
      {cards.map((card, index) => item(card, index))}
    </kpzi-carousel>
  </div>
);

/** The Web Component: native list items and real previous/next buttons. */
export const Playground: Story = {
  render: renderCarousel,
};

/** Large, medium and small items resize as the leading item changes. */
export const MultiBrowse: Story = {
  args: { variant: 'multi-browse' },
  render: renderCarousel,
};

/** Equal-width items scroll past the edge without a clipping mask. */
export const Uncontained: Story = {
  args: { variant: 'uncontained' },
  render: renderCarousel,
};

/** The HTML/CSS layer on plain native elements: no JavaScript and no Web Component controls. */
export const HtmlCss: Story = {
  name: 'HTML/CSS',
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={frame}>
      <section className="kpzi-carousel kpzi-carousel--multi-browse" aria-label="Featured places">
        <ul className="kpzi-carousel__items" tabIndex={0}>
          {cards.map((card, index) => item(card, index))}
        </ul>
      </section>
    </div>
  ),
};

/** Content that is not interactive remains a native list; links are app-owned. */
export const Cards: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={frame}>
      <kpzi-carousel label="Places to visit">
        {cards.slice(0, 4).map((card, index) => item(card, index, true))}
      </kpzi-carousel>
    </div>
  ),
};

/** Fewer items than the viewport: the list remains useful and both controls disable at the ends. */
export const FewItems: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={frame}>
      <kpzi-carousel label="Two places">
        {cards.slice(0, 2).map((card, index) => item(card, index))}
      </kpzi-carousel>
    </div>
  ),
};

/** Many items can be browsed with buttons, trackpad, touch or ordinary keyboard scrolling. */
export const ManyItems: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={frame}>
      <kpzi-carousel label="All places">
        {Array.from({ length: 12 }, (_, index) => item(cards[index % cards.length], index))}
      </kpzi-carousel>
    </div>
  ),
};

/** An empty list has no active controls and keeps its named region. */
export const Empty: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={frame}>
      <kpzi-carousel label="No places available" />
    </div>
  ),
};

/** Light and dark themes, plain HTML/CSS and the Web Component side by side. */
export const Themes: Story = {
  name: 'Light and dark',
  parameters: { controls: { disable: true }, layout: 'padded' },
  render: () => (
    <div className="sb-column">
      {(['light', 'dark'] as const).map((theme) => (
        <section
          key={theme}
          data-kpzi-theme={theme}
          className="sb-column"
          style={{
            ...frame,
            boxSizing: 'border-box',
            padding: 'var(--kpzi-space-4)',
            borderRadius: 'var(--kpzi-radius-lg)',
            border: 'var(--kpzi-border-width-thin) solid var(--kpzi-color-border)',
            background: 'var(--kpzi-color-canvas)',
            color: 'var(--kpzi-color-text)',
          }}
        >
          <kpzi-carousel label={`Featured places in ${theme}`}>
            {cards.slice(0, 4).map((card, index) => item(card, index))}
          </kpzi-carousel>
          <section
            className="kpzi-carousel kpzi-carousel--uncontained"
            aria-label={`Other places in ${theme}`}
          >
            <ul className="kpzi-carousel__items" tabIndex={0}>
              {cards.slice(0, 4).map((card, index) => (
                <li
                  key={`${card.title}-${index}`}
                  className="kpzi-carousel__item kpzi-carousel__item--uncontained"
                >
                  <article className="kpzi-card kpzi-card--filled">
                    <h3 className="kpzi-card__headline">{card.title}</h3>
                    <p className="kpzi-card__subhead">{card.detail}</p>
                  </article>
                </li>
              ))}
            </ul>
          </section>
        </section>
      ))}
    </div>
  ),
};

/** Directional controls and scroll-snap order follow the writing direction. */
export const RightToLeft: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div dir="rtl" lang="ar" style={frame}>
      <kpzi-carousel label="أماكن مميزة" previous-label="المكان السابق" next-label="المكان التالي">
        {cards.slice(0, 5).map((card, index) => item(card, index))}
      </kpzi-carousel>
    </div>
  ),
};
