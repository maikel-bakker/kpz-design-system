/**
 * Shadow styles for <kpzi-carousel>.
 *
 * The visual styles are the HTML/CSS layer in `carousel.css`, shared unchanged with plain-HTML users.
 * This file adds only what needs shadow DOM: host display, reserved control space and styling for
 * the slotted items. Write the reason next to each rule.
 */
import carouselLayerStyles from './carousel.css?inline';

/** Each value is a `.kpzi-carousel--<value>` modifier in carousel.css. */
export const CAROUSEL_VARIANTS = ['multi-browse', 'uncontained'] as const;

/** The HTML/CSS layer, adopted first. */
export const carouselStyles: string = carouselLayerStyles;

/** Component-only rules, adopted after the layer. */
export const carouselHostStyles = `
:host {
  display: block;
}

:host([hidden]) {
  display: none;
}

/*
 * The controls overlay the scrollport; reserve their targets at both inline edges so they never
 * cover slotted content, including when focus scrolls an item into view.
 */
:host .kpzi-carousel__items {
  padding-inline: calc(var(--kpzi-carousel-control-size) + var(--kpzi-space-4));
  scroll-padding-inline: calc(var(--kpzi-carousel-control-size) + var(--kpzi-space-4));
}

/*
 * Items are slotted light-DOM children. They need a shadow-boundary rule so the Web Component
 * remains styled when an app imports only its component entry point, without the global layer CSS.
 */
::slotted(.kpzi-carousel__item) {
  box-sizing: border-box;
  flex: 0 0 min(
    100%,
    calc(
      var(--kpzi-space-16) + var(--kpzi-space-16) + var(--kpzi-space-16) +
        var(--kpzi-space-16)
    )
  );
  min-inline-size: 0;
  scroll-snap-align: start;
  scroll-margin-inline: var(--kpzi-space-2);
  transition:
    flex-basis var(--kpzi-carousel-transition-duration)
      var(--kpzi-carousel-transition-easing);
}

::slotted(.kpzi-carousel__item--large),
::slotted(.kpzi-carousel__item--uncontained) {
  flex-basis: min(
    100%,
    calc(
      var(--kpzi-space-16) + var(--kpzi-space-16) + var(--kpzi-space-16) +
        var(--kpzi-space-16)
    )
  );
}

::slotted(.kpzi-carousel__item--medium) {
  flex-basis: min(
    100%,
    calc(var(--kpzi-space-16) + var(--kpzi-space-16) + var(--kpzi-space-16))
  );
}

::slotted(.kpzi-carousel__item--small) {
  flex-basis: min(100%, calc(var(--kpzi-space-16) + var(--kpzi-space-16)));
}
`;
