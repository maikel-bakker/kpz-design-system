# App layout contract

The app layout gives application chrome one responsive shell and one main scroll region. [Decision #251](https://github.com/maikel-bakker/kpz-design-system/issues/251) · [Implementation #253](https://github.com/maikel-bakker/kpz-design-system/issues/253)

## Regions and server markup

The app supplies one header, a named navigation region, a main region, and optional supporting content and FAB. The skip link is the first focusable element and points to the main region. The application owns the heading, title, routing and content. After an app-driven route change, the app can call `focusMain()` to focus the main heading or the main region.

Use the same region order and CSS grid in the plain HTML and Web Component layers. A container around the region grid owns the width query, so the shell follows its available inline size inside an application, embed or Storybook canvas. Use the existing 600 px and 840 px thresholds. Render the landmarks and skip link in light DOM so they work before upgrade.

## Navigation and scroll

| Available width    | Navigation                                                                  | Supporting pane                          |
| ------------------ | --------------------------------------------------------------------------- | ---------------------------------------- |
| Compact            | A bottom bar by default. An app-selected drawer opens as a modal.           | After main content in the scroll region. |
| Medium             | A rail on the inline-start side.                                            | After main content in the scroll region. |
| Expanded and wider | A rail by default. An app-selected drawer occupies the inline-start column. | Beside the main content when supplied.   |

Keep the single adaptive `kpzi-navigation` element from #196. The layout provides the width context and sets the effective bar or rail presentation without duplicating destinations. A compact modal drawer opens in response to its trigger and returns focus there when dismissed.

The main region remains in the same DOM tree as its top app bar and FAB. Give it a stable ID and use the existing scroll-target hooks to observe it. This keeps the CSS shell and upgrade paths compatible with the scroll helper. The collapsing top app bar and extended FAB follow the same scroll region and respect reduced motion.

The layout is the owner of any future hide-on-scroll behavior. The first release keeps navigation and app bars visible while scrolling. A later hide-on-scroll enhancement needs keyboard focus visibility, immediate reveal on focus, reduced-motion coverage and verification in both directions. [Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum)

## Acceptance evidence for #253

- Verify matching region order and navigation placement before and after upgrade at compact, medium, expanded and large widths.
- Verify the first Tab stop, skip link target, named landmarks, app-triggered focus after navigation, and compact drawer focus restoration.
- Verify that scrolling the main region drives the top app bar and extended FAB, including reduced motion.
- Check reflow at 320 CSS px, 200% zoom and focus visibility around chrome. Review light, dark, LTR and RTL in Storybook.
