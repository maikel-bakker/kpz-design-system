# Karpouzi foundations

This is the initial KPZI foundation contract. It uses the Practical UI approach as a reference point while keeping the system's rules, naming, and implementation decisions owned by Karpouzi.

The consumer-facing version is the **Foundations** section in Storybook (`src/foundations/*.mdx`). Its tables, swatches and contrast record are read from [tokens.json](../../src/tokens/tokens.json), so they follow token changes on their own; prose changes here that matter to consumers also go there.

The chapter-by-chapter digest is maintained in [the Practical UI foundations reference](../skills/practical-ui-foundations/references/practical-ui-digest.md). This document is the shorter system-level contract; the reference is the working guidance for implementation and review.

## Visual reference

Visual reference: Material 3 (look and feel, purple primary). The brand palette is the M3 baseline palette itself: the purple primary (`#6750A4` light, `#D0BCFF` dark) and its neutral tones, chosen over palettes generated from the logo colours ([#12](https://github.com/maikel-bakker/kpz-design-system/issues/12)). KPZI keeps its own semantic names, rules and accessibility requirements; M3 is a reference, not a dependency.

- Palette primitives use the M3 baseline tonal values (`purple-40` #6750A4 primary, M3 baseline neutrals and neutral variants, and `purple-variant-*` for the M3 secondary palette: the primary hue at low chroma, as `neutral-variant` is to `neutral`). Primitive names carry the M3 tone number.
- Components follow the M3 shape and type feel (fully rounded buttons, label-large type), but KPZI rules win where they differ: 44px default target, three action weights, contrast-checked state colours (solid tones on filled controls, state layers on transparent ones), Practical UI hierarchy rules.
- No M3 library, package or role names are consumed. The mapping below is documentation only.

| KPZI semantic token                                           | M3 baseline role                                               | Value                                 |
| ------------------------------------------------------------- | -------------------------------------------------------------- | ------------------------------------- |
| `canvas`                                                      | surface                                                        | #FFFBFE                               |
| `surface`                                                     | surface-container-lowest                                       | #FFFFFF                               |
| `surface-raised`                                              | surface-container                                              | #F3EDF7                               |
| `surface-overlay`                                             | surface-container-high                                         | #ECE6F0                               |
| `scrim`                                                       | scrim (neutral 0) at 32%                                       | #000000 at 32%                        |
| `shadow-key` / `shadow-ambient`                               | shadow (neutral 0) at 30% / 15%                                | #000000 at 30% / 15%                  |
| `surface-disabled`                                            | on-surface at 12% (solid approximation)                        | #E6E0E9                               |
| `text`                                                        | on-surface                                                     | #1D1B20                               |
| `text-muted`                                                  | on-surface-variant                                             | #49454F                               |
| `text-disabled`                                               | on-surface at 38% (solid approximation)                        | #938F99                               |
| `border`                                                      | outline-variant                                                | #CAC4D0                               |
| `border-strong`                                               | outline                                                        | #79747E                               |
| `action`                                                      | primary                                                        | #6750A4                               |
| `on-action`                                                   | on-primary                                                     | #FFFFFF                               |
| `action-hover` / `action-active`                              | primary tones 30 / 20 (replaces hover/pressed state layers)    | #4F378B / #381E72                     |
| `focus`                                                       | primary                                                        | #6750A4                               |
| `action-subtle` / `on-action-subtle`                          | secondary-container / on-secondary-container                   | #E8DEF8 / #1D192B                     |
| `surface-inverse` / `text-inverse` / `action-inverse`         | inverse-surface / inverse-on-surface / inverse-primary         | #322F35 / #F5EFF7 / #D0BCFF           |
| `danger` / `on-danger` / `danger-subtle` / `on-danger-subtle` | error / on-error / error-container / on-error-container        | #B3261E / #FFFFFF / #F9DEDC / #410E0B |
| `success`, `warning`, `info` (same four roles)                | custom colours harmonized to primary, tones 40 / 100 / 90 / 10 | #006C49, #914C00, #4A4DCF (tone 40)   |

Dark theme (M3 baseline dark scheme, same purple primary):

| KPZI semantic token                                           | M3 baseline dark role                                         | Value                                 |
| ------------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------- |
| `canvas`                                                      | surface                                                       | #141218                               |
| `surface`                                                     | surface-container-lowest                                      | #0F0D13                               |
| `surface-raised`                                              | surface-container                                             | #211F26                               |
| `surface-overlay`                                             | surface-container-high                                        | #2B2930                               |
| `scrim`                                                       | scrim at 50% (KPZI: darker than M3's 32%)                     | #000000 at 50%                        |
| `shadow-key` / `shadow-ambient`                               | shadow at 30% / 15%                                           | #000000 at 30% / 15%                  |
| `surface-disabled`                                            | on-surface at 12% (solid approximation, neutral 22)           | #36343B                               |
| `text`                                                        | on-surface                                                    | #E6E0E9                               |
| `text-muted`                                                  | on-surface-variant                                            | #CAC4D0                               |
| `text-disabled`                                               | on-surface at 38% (solid approximation, neutral variant 50)   | #79747E                               |
| `border`                                                      | outline-variant                                               | #49454F                               |
| `border-strong`                                               | outline                                                       | #938F99                               |
| `action`                                                      | primary                                                       | #D0BCFF                               |
| `on-action`                                                   | on-primary                                                    | #381E72                               |
| `action-hover` / `action-active`                              | primary tones 90 / 95                                         | #EADDFF / #F6EDFF                     |
| `focus`                                                       | primary                                                       | #D0BCFF                               |
| `action-subtle` / `on-action-subtle`                          | secondary-container / on-secondary-container                  | #4A4458 / #E8DEF8                     |
| `surface-inverse` / `text-inverse` / `action-inverse`         | inverse-surface / inverse-on-surface / inverse-primary        | #E6E0E9 / #322F35 / #6750A4           |
| `danger` / `on-danger` / `danger-subtle` / `on-danger-subtle` | error / on-error / error-container / on-error-container       | #F2B8B5 / #601410 / #8C1D18 / #F9DEDC |
| `success`, `warning`, `info` (same four roles)                | custom colours harmonized to primary, tones 80 / 20 / 30 / 90 | #6DDBA7, #FFB77F, #C0C1FF (tone 80)   |

KPZI keeps semantic names rather than M3 role names because the semantic names describe purpose in KPZI terms (canvas, action, text-muted) and stay valid if the visual reference changes. Filled controls use solid tonal steps for hover and pressed (`action-hover`, `action-active`), so their states have exact, testable colours. Transparent controls use M3 state layers (`state-layer.hover` 8%, `state-layer.pressed` 12%, of their content colour), so the cue is equally visible on every surface; the contrast record checks text and outlines on the layer over each surface.

## Product principle

Make the intended action and information hierarchy obvious with the fewest visual decisions necessary.

## Foundation priorities

1. Structure before styling: semantic HTML, layout, grouping, and content order.
2. Hierarchy before decoration: type, spacing, and contrast establish importance.
3. Semantics before colour: colour reinforces meaning and never carries meaning alone.
4. Reuse before invention: use existing components and patterns when they fit.
5. Real content before polish: test long, short, empty, error, and loading states.
6. Accessibility throughout: keyboard, focus, contrast, motion, and assistive technology behavior are part of the design.

## Baseline token direction

The token layer should be split into global primitives, semantic aliases, and component tokens. Components consume aliases or component tokens only. The initial draft is in [tokens.json](../../src/tokens/tokens.json); brand primitives remain intentionally provisional.

### Spacing

Use a 4px base unit. Start with: `space-1` 4px, `space-2` 8px, `space-3` 12px, `space-4` 16px, `space-5` 20px, `space-6` 24px, `space-8` 32px, `space-10` 40px, `space-12` 48px, `space-16` 64px.

### Layout

- Breakpoints are the five Material 3 window size classes: compact (below 600px), medium (`breakpoint.medium` 600px), expanded (840px), large (1200px) and extra-large (1600px). They are mobile first: the compact layout has no query, and each larger class adds a `width >=` query.
- Custom properties can't be used in media queries, so the breakpoint tokens are emitted for documentation, `calc()` and scripts, and page layout repeats the literal in range syntax (`@media (width >= 840px)`) with the token name in a comment. A unit test (`src/foundations/tokens.test.ts`) fails when a media query width in `src/` is not a breakpoint value. There is no `@custom-media` build step.
- Page grid: 4 columns with 16px margins and gutters in compact, 8 columns with 24px in medium, 12 columns with 24px from expanded. `--kpzi-grid-columns`, `--kpzi-grid-margin` and `--kpzi-grid-gutter` hold the current class's values (switched by media queries that `scripts/build-tokens.mjs` generates from the `grid` group's `$extensions.kpzi.responsive`), so a page grid needs no media queries of its own. The per-class tokens are `--kpzi-grid-<class>-<columns|margin|gutter>`.
- Container widths: `container.sm` 600px, `md` 840px, `lg` 1200px, `xl` 1600px, used as `max-inline-size` with `margin-inline: auto`. Running text is capped by `measure.body`, not by containers.
- Components use container queries, never window media queries, so they adapt to the space they are placed in. Their thresholds come from their content, not from the breakpoints.
- Grids, margins and centring use logical properties, so the layout mirrors right-to-left.

### Typography

Define roles rather than styling arbitrary text: display, heading, body, label, caption, and code. Every role needs size, weight, line-height, and maximum measure guidance.

The typeface is **Noto Sans**, self-hosted by `src/styles/fonts.css`, which apps import next to `tokens.css`: one variable file per script subset covers every weight, and the browser downloads a subset only when the page uses it, about 36 KB for a Latin page. It loads with `font-display: swap` over the system UI face. It covers Latin, Greek, Cyrillic, Vietnamese and Devanagari; other scripts use the system face for now [#61](https://github.com/maikel-bakker/kpz-design-system/issues/61). Upright only: there is no italic style yet. The `code` role uses Noto Sans Mono, self-hosted the same way.

The roles follow the Material 3 type scale with KPZI names: `display` (45/52), `heading-xl` (32/40), `heading-lg` (28/36), `heading-md` (24/32), `heading-sm` (22/28), `title` (16/24 medium), `body` (16, unitless 1.5), `body-sm` (14/20), `label` (14/20 medium), `label-sm` (12/16 medium), `caption` (12/16) and `code` (14/20 mono). Sizes and line heights are `rem` primitives (`font.size.xs` to `4xl`, `font.line-height.xs` to `4xl`, paired by name). The heading level is semantic HTML and chosen independently of the visual role. `measure.body` (65ch) caps running text as `max-inline-size` on text blocks, never on layout containers.

### Colour

Define palette primitives separately from semantic aliases. At minimum, aliases should cover canvas, surface, raised surface, text, muted text, border, focus, action, success, warning, danger, and info. Each status needs a non-colour cue when used in a meaningful state.

- **Subtle action** (`action-subtle`, `on-action-subtle`; M3 secondary container). A quiet, purple-tinted container for tonal controls: the tonal icon button at rest, a selected filter chip, the navigation indicator. Its content uses `on-action-subtle`. The container is below 3:1 against the canvas and surfaces by design, as in M3, so it never carries the control's boundary or state alone: the icon or label identifies the control, and a selected state that matters uses the `action` fill or a non-colour cue. Hover and pressed mix the `action` state layer over it. Do not use it as a general card or panel background (use the surface roles) or for status (use `<status>-subtle`).
- **Inverse** (`surface-inverse`, `text-inverse`, `action-inverse`; M3 inverse surface, inverse on-surface, inverse primary). A container that stands out from the page by flipping it: dark in the light theme, light in the dark theme. Only for small, transient elements over content, such as snackbars and plain tooltips; never for large areas or page chrome. Text and icons use `text-inverse`, an action uses `action-inverse`. Components alias these through their own component tokens (for example the snackbar's action and close button), not through a Button or Icon button variant. The focus ring (`focus`) is not checked against `surface-inverse`: a focusable control on an inverse surface needs its own ring colour, decided with the first such component.

### Light and dark themes

KPZI ships a light and a dark theme, and both are first-class: every colour decision, component and pattern must work in both.

- Themes re-map only the semantic colour layer. Primitives and component tokens are theme-independent. Each semantic colour has a light and a dark value (`$value` and `$extensions.kpzi.darkValue` in `tokens.json`), emitted as `light-dark(<light>, <dark>)` in `tokens.css`.
- The page follows the operating system by default (`color-scheme: light dark` on `:root`). `data-kpzi-theme="light"` or `"dark"` forces a theme on `<html>` or on any element for a scoped section. Components need no theme code: values resolve where they are used, including inside shadow roots.
- Dark is not inverted light. It uses the M3 dark tones: dark neutral surfaces, lighter (tone 80) action colour with dark (tone 20) text on filled actions.
- Hover and pressed move away from the canvas in both themes: darker in light (tones 30, 20), lighter in dark (tones 90, 95). Subtle fills move from near the canvas toward the action colour (light 95, 90, 80; dark 10, 20, 30).
- `action-subtle` is tone 90 of the low-chroma `purple-variant` palette in light and tone 30 in dark, with `on-action-subtle` at tone 10 and 90: the same container and on-container tones as the status `-subtle` roles.
- Inverse roles swap the neutral ends: `surface-inverse` is neutral 20 in light and neutral 90 in dark, `text-inverse` neutral 95 and 20. `action-inverse` is the other theme's action colour (purple 80 in light, 40 in dark).
- Raised surfaces are lighter than the canvas in dark, as elevation: `surface-raised` (container) in flow, `surface-overlay` (container-high) in the top layer. `surface` (container-lowest) is darker than the canvas, following the M3 roles.
- Every contrast pair is recorded for both themes, and a token change re-runs both records.
- Requires `light-dark()` (Chrome/Edge 123, Firefox 120, Safari 17.5). Older browsers get no semantic colours.

### Shape and elevation

Use a small radius scale and restrained elevation. Borders and surface contrast should do most of the grouping work; shadows should communicate layering, not decorate every card.

Elevation is a shadow and a surface tone together ([#30](https://github.com/maikel-bakker/kpz-design-system/issues/30)):

- **Shadows.** `elevation-1` to `elevation-5` are the Material 3 levels 1 to 5, each a key layer (`shadow-key`, black at 30%) and an ambient layer (`shadow-ambient`, black at 15%). Level 0 is no shadow (`box-shadow: none`), and is the default: cards are flat with a border unless they need to lift. The shadows are the same in both themes.
- **Tone.** In dark, a shadow barely shows on the near-black canvas, so the surface tone carries the elevation, as in M3: content in flow sits on `surface-raised` (container), overlays on `surface-overlay` (container-high), which is lighter than the cards under it. In light the two tones are close and the shadow does the work.
- **Levels in use.** 0: flat content. 1: an elevated card, a sticky header once content scrolls under it. 2: menus, popovers, listboxes, tooltips. 3: dialogs and toasts. 4 and 5: hover of level 3 and content being dragged. A hover state goes one level up.
- **Scrim.** `scrim` dims the page behind modal overlays: black at 32% in light (M3) and at 50% in dark, where 32% barely separates the overlay from the canvas. Only modal overlays get a scrim; menus and popovers do not.
- **Layering.** Overlays go in the top layer, which sits above every `z-index`: a modal dialog is a native `<dialog>` opened with `showModal()` (its `::backdrop` uses `scrim`), and menus, popovers, listboxes, tooltips and toasts use the `popover` attribute. They take no z-index token, and components do not build their own overlay stacking, focus trap or inert background where the platform provides one. Only stacking inside the page uses z-index tokens: `layer-raised` (1) for content lifted above its siblings and `layer-sticky` (2) for sticky or fixed page chrome.
- **Positioning.** Menus, tooltips and popovers are placed next to their trigger with CSS anchor positioning (`anchor-name` on the anchor, `position-anchor` on the overlay, `position-try` for the fallback positions when it would overflow) and enter the top layer through the native Popover API. Keep the anchor and the positioned element in the same tree scope (both in the same shadow root, or both in the light DOM): anchoring across shadow boundaries is uneven between browsers. Components anchor through one shared helper in `src/core` (not built yet), so a fallback for older browsers can slot in there ([#118](https://github.com/maikel-bakker/kpz-design-system/issues/118)). This is a deliberate exception to the browser support policy, which builds core behaviour on Baseline widely available features ([#35](https://github.com/maikel-bakker/kpz-design-system/issues/35)): anchor positioning is missing in Safari 18 and older (iOS before 26) and in Firefox before 147. [#98](https://github.com/maikel-bakker/kpz-design-system/issues/98)
- **Forced colors.** Forced-colors mode removes shadows and replaces the scrim's colour, so every elevated surface (level 1 or higher) also has a `border-width-thin` border, `transparent` outside forced colors. The system draws it in `CanvasText`, so the layer keeps an edge. Flat cards already have a visible `border`.

## Token naming and layers

- Source of truth: [`src/tokens/tokens.json`](../../src/tokens/tokens.json), in the [Design Tokens Community Group](https://www.designtokens.org/) format: `$value`, `$type` and `$description` on tokens, `$description` on groups. KPZI-only data (the dark value, M3 roles) lives under `$extensions.kpzi`. Values use the string form (`"16px"`, `"#6750A4"`) that design-token tools read today. The package publishes the file as `@kpzi/design-system/tokens.json`.
- `src/styles/tokens.css` is generated from it by `scripts/build-tokens.mjs` (`npm run tokens`), inside the `kpzi.tokens` cascade layer. With `fonts.css` (`@font-face` only), it is the only global KPZI CSS: custom properties and `color-scheme` on `:root`. KPZI ships no page styles or reset. Never edit it by hand. `npm run lint` (pre-commit hook and CI) fails when it is out of date, and the generator fails on unresolved references and on a semantic colour without a dark value. A group's `$description` becomes the comment above its block.
- CSS custom properties follow `--kpzi-<group>-<name>`, where the group is the top-level token group and the name is the path below it joined with hyphens: `--kpzi-color-action`, `--kpzi-space-4`, `--kpzi-radius-md`, `--kpzi-focus-ring-width`, `--kpzi-control-height-md`, `--kpzi-type-label`, `--kpzi-motion-duration-fast`.
- The `color.semantic.*` layer drops the `semantic` segment in CSS (`color.semantic.action` becomes `--kpzi-color-action`).
- Palette primitives are emitted as `--kpzi-palette-*` so they cannot be confused with semantic colour. Components never reference `--kpzi-palette-*`.
- Component tokens are `--kpzi-<component>-<variant|size>-<property>[-<state>]`, for example `--kpzi-button-secondary-text-hover`, `--kpzi-button-sm-min-height`. They alias semantic tokens only.
- Names describe role, not appearance (`text-muted`, not `grey-dark`). State suffixes are `-hover`, `-active` (pressed) and `-disabled`; focus uses the shared focus ring tokens.
- Typography roles expose longhand parts (`-family`, `-size`, `-weight`, `-line-height`) and a `font` shorthand (`--kpzi-type-label`). Font sizes and label line height use `rem` so they follow user text-size settings.
- Themes override the semantic layer. Component tokens are declared at `:root`, but `light-dark()` stays unresolved through `var()` and picks its value from the `color-scheme` of the element that uses it. So `data-kpzi-theme` works on `<html>` or on any section, including the shadow roots inside it, with no re-declared component tokens (tested in `src/foundations/themes.test.ts`).

## CSS class naming (HTML/CSS layer)

- Each component's visual styles are a standalone HTML/CSS layer (see "Component layers" in `AGENTS.md`). Its classes use BEM with the `kpzi-` prefix: block `.kpzi-<component>`, modifier `.kpzi-<component>--<modifier>`, element `.kpzi-<component>__<element>`. Example: `.kpzi-button`, `.kpzi-button--primary`, `.kpzi-button--sm`, `.kpzi-button__spinner`.
- The bare block is the default variant and size, so `.kpzi-button` alone is a secondary, md button. Explicit default modifiers (`--secondary`, `--md`) are also accepted.
- Modifier names match the Web Component's attribute values (`variant="primary"` becomes `--primary`, `full-width` becomes `--full-width`).
- No state classes: states come from native semantics and ARIA (`:disabled`, `[aria-busy='true']`, `[aria-invalid='true']`, `[aria-pressed='true']`).
- Class names never encode appearance (`--primary`, not `--purple`).

## Form validation

- A KPZI form control shows an error only when the app sets its `error` text. Native constraints (`required`, `minlength`, the input type) still block submission and set `validity`, but never turn the field red or announce on their own, and the control is not marked `aria-invalid="true"` until `error` is set. [#80](https://github.com/maikel-bakker/kpz-design-system/issues/80)
- Recommended pattern: validate on submit, move focus to the first invalid field, then update errors live as the user fixes each field. The pattern, with code, is in the Text field docs ("Validation pattern" in `src/components/text-field/TextField.mdx`), and every form control page links to it. How focus looks on an invalid field is open ([#96](https://github.com/maikel-bakker/kpz-design-system/issues/96)).
- New form controls follow the same rule.

## Motion

- Durations: `fast` 100ms (control state changes, small exits), `normal` 200ms (small reveals, exits of menus and snackbars), `moderate` 300ms (enters of menus, popovers, snackbars and expanding sections; exits of dialogs), `slow` 400ms (enters of dialogs, sheets and drawers). An exit is shorter than its enter.
- Easing (Material 3): `standard` `cubic-bezier(0.2, 0, 0, 1)` for state changes in place; `standard-enter` `(0, 0, 0, 1)` and `standard-exit` `(0.3, 0, 1, 1)` for small elements; `emphasized-enter` `(0.05, 0.7, 0.1, 1)` and `emphasized-exit` `(0.3, 0, 0.8, 0.15)` for large surfaces.
- Enter and exit transitions animate `opacity` and at most a short `transform`, never layout properties. Elements entering the top layer or leaving `display: none` use `@starting-style` and `transition-behavior: allow-discrete`; without support they appear at once, like reduced motion.
- Under `prefers-reduced-motion: reduce` every duration token resolves to 0ms at `:root`, enter and exit included. Components must use the duration tokens rather than literal durations so the override applies automatically.
- Do not animate layout (size, position) for control state changes; transition colour, background and border only. Focus rings appear immediately. No ripple effect.

## Icons

Full rules: Storybook Foundations/Icons (`src/foundations/Icons.mdx`); component: `src/components/icon/Icon.mdx`.

- Set: Material Symbols Rounded, weight 400, fill 0, grade 0, optical size 24, curated in `src/icons/icons.json`. The SVGs are vendored in `src/icons/svg/` (Apache-2.0) and `npm run icons` generates one module per icon (`@kpzi/design-system/icons/<name>`), which registers it for `<kpzi-icon name="…">`. `npm run lint` fails when a generated module is out of date.
- Sizes: `--kpzi-icon-size-sm` 18px inside controls, `--kpzi-icon-size-md` 24px standalone (default), `--kpzi-icon-size-lg` 36px for emphasis. rem, so icons scale with text.
- Naming: the Material name in kebab-case (`arrow-back`), one flat namespace. Directional icons use logical names (back/forward), never left/right.
- Filled icons: a fill 1 form, named `<name>-filled` (`"fill": true` in `icons.json`), ships on demand only for icons that show a selected or toggled state (`favorite`, `home`, `person`, `settings`, `info`, `check-circle`). Components that show selection swap to it when selected; it is never used for emphasis.
- Colour: `fill: currentColor`, no icon colour tokens; both themes and forced-colours mode follow the context's text colour. Informative icons need 3:1 (WCAG 1.4.11), met by every text and status role.
- Right-to-left: icons marked `mirror` (arrows, chevrons, send, log out) flip via `.kpzi-icon--mirror:dir(rtl)` in `icon.css`, the one sanctioned direction selector in component CSS.
- Accessible names: icons are decorative (`aria-hidden`) by default. Icon-only controls carry the name on the control; a standalone meaningful icon gets `label` (`role="img"`). Icon-only targets are at least 24 × 24px including spacing, preferably 44px.

## Action hierarchy and Button tokens

- Three action weights only, one primary per meaningful context:
  - **primary** = M3 filled: `action` fill, `on-action` text.
  - **secondary** = M3 outlined: no fill, `action` text, 1px `border-strong` (M3 outline) border.
  - **tertiary** = M3 text: no fill or border, `action` text.
- Secondary is outlined rather than tonal because the outline gives a non-colour boundary (3:1 against every validated surface) and keeps a clear visual step between the three weights. The tonal container (`action-subtle`) is below 3:1 against the page, so it could not carry the button's boundary. A tonal fill (`primary-container`) reads close to a hovered filled button and weakens the hierarchy.
- States: primary hover and pressed step the fill darker (`action-hover`, `action-active`). Secondary and tertiary hover add an 8% `action` state layer with `action-hover` text; pressed uses a 12% layer with `action-active` text. The secondary border becomes `action` when pressed, a stronger cue than `border-strong`.
- Shape and type: fully rounded (`radius-pill`), label `type.label` 14px / 500 / 20px (M3 label-large) for both sizes.
- Sizes: **md** (default) uses `control-height-md` 44px min height and `space-6` (24px) inline padding. **sm** uses `control-height-sm` 32px and `space-3` (12px) inline padding. Both define `padding-block` so wrapped labels do not touch the edge.
- Target size: md meets the 44px recommendation. sm is below 44px; it meets WCAG 2.2 SC 2.5.8 (24px minimum) on its own because it is 32px tall and the inline padding alone gives at least 24px width, but use it only in dense, pointer-first contexts with at least `space-2` between adjacent targets. Prefer md on touch layouts.
- Shared tokens: `gap` `space-2`, `border-width` `border-width-thin`, transition `motion-duration-fast` with `motion-easing-standard`. All variants keep a 1px border (same colour as the fill for primary, transparent for tertiary) so variants share identical dimensions and forced-colors mode can draw a boundary.
- Focus: 3px `focus-ring-color` outline with a 2px `focus-ring-offset`, drawn with `outline` on `:focus-visible` so it follows the pill shape and survives forced-colors mode. The ring sits on the parent surface, not on the fill.
- Disabled: primary uses `surface-disabled` fill; secondary keeps a `border` outline; tertiary has neither; all use `text-disabled`. Disabled controls are exempt from WCAG 1.4.3, so disabled must never be the only explanation. Prefer keeping the action enabled and explaining unmet requirements.
- Secondary and tertiary have no fill, so they are only valid on `canvas`, `surface`, `surface-raised` or `surface-overlay` until other surfaces are validated.

### Contrast record (WCAG 2.x relative luminance)

The pairs and their requirements are data in `src/foundations/contrast.ts`, which the Colour page in Storybook renders. `npm run test-unit` (`src/foundations/contrast.test.ts`) checks every pair against its requirement in both themes, and checks that the tables below list the same pairs with the computed ratios. After a token change, update the ratios the test reports; to rely on a new pair, add it to `contrast.ts` and to both tables. A background written `surface+hover` or `surface+pressed` (or `action-subtle+hover`, for any semantic colour) is that colour under an `action` state layer at the `state-layer.hover` (8%) or `state-layer.pressed` (12%) opacity. A requirement written "known failure" is recorded so the gap stays visible and is not checked; the text says how the system avoids relying on it.

Light theme:

| Pair                                                                                                                                                             | Ratio                                     | Requirement                                                   |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | ------------------------------------------------------------- |
| `on-action` on `action` (primary rest)                                                                                                                           | 6.44:1                                    | 4.5:1 pass                                                    |
| `on-action` on `action-hover`                                                                                                                                    | 9.33:1                                    | 4.5:1 pass                                                    |
| `on-action` on `action-active`                                                                                                                                   | 13.15:1                                   | 4.5:1 pass                                                    |
| `action` text on `canvas` / `surface` / `surface-raised` / `surface-overlay`                                                                                     | 6.28 / 6.44 / 5.60 / 5.26:1               | 4.5:1 pass                                                    |
| `action` fill boundary vs `canvas` / `surface` / `surface-raised` / `surface-overlay`                                                                            | 6.28 / 6.44 / 5.60 / 5.26:1               | 3:1 pass                                                      |
| `action-hover` on `canvas+hover` / `surface+hover` / `surface-raised+hover` / `surface-overlay+hover`                                                            | 8.11 / 8.33 / 7.26 / 6.85:1               | 4.5:1 pass                                                    |
| `action-active` on `canvas+pressed` / `surface+pressed` / `surface-raised+pressed` / `surface-overlay+pressed`                                                   | 10.78 / 11.07 / 9.70 / 9.15:1             | 4.5:1 pass                                                    |
| `border-strong` vs `canvas+hover` / `surface+hover` / `surface-raised+hover` / `surface-overlay+hover`                                                           | 3.96 / 4.06 / 3.55 / 3.34:1               | 3:1 pass                                                      |
| `action` (pressed border) vs `canvas+pressed` / `surface+pressed` / `surface-raised+pressed` / `surface-overlay+pressed`                                         | 5.28 / 5.42 / 4.75 / 4.48:1               | 3:1 pass                                                      |
| `action` (checkbox) vs `canvas+hover` / `surface+hover` / `surface-raised+hover` / `surface-overlay+hover`                                                       | 5.60 / 5.75 / 5.02 / 4.73:1               | 3:1 pass                                                      |
| `border-strong` vs `canvas+pressed` / `surface+pressed` / `surface-raised+pressed` / `surface-overlay+pressed`                                                   | 3.73 / 3.83 / 3.36 / 3.17:1               | 3:1 pass                                                      |
| `border-strong` vs `canvas` / `surface` / `surface-raised` / `surface-overlay`                                                                                   | 4.44 / 4.55 / 3.96 / 3.72:1               | 3:1 pass                                                      |
| `focus` ring vs `canvas` / `surface` / `surface-raised` / `surface-overlay`                                                                                      | 6.28 / 6.44 / 5.60 / 5.26:1               | 3:1 pass                                                      |
| `text` on `canvas` / `surface-raised` / `surface-overlay`                                                                                                        | 16.65 / 14.85 / 13.94:1                   | 4.5:1 pass                                                    |
| `text-muted` on `canvas` / `surface-raised` / `surface-overlay`                                                                                                  | 9.11 / 8.13 / 7.63:1                      | 4.5:1 pass                                                    |
| `info` text on `canvas` / `surface` / `surface-raised` / `surface-overlay`                                                                                       | 6.29 / 6.45 / 5.61 / 5.27:1               | 4.5:1 pass                                                    |
| `on-info` on `info`                                                                                                                                              | 6.45:1                                    | 4.5:1 pass                                                    |
| `on-info-subtle` on `info-subtle`                                                                                                                                | 13.32:1                                   | 4.5:1 pass                                                    |
| `info` on `info-subtle`                                                                                                                                          | 5.01:1                                    | 4.5:1 pass                                                    |
| `success` text on `canvas` / `surface` / `surface-raised` / `surface-overlay`                                                                                    | 6.32 / 6.48 / 5.64 / 5.29:1               | 4.5:1 pass                                                    |
| `on-success` on `success`                                                                                                                                        | 6.48:1                                    | 4.5:1 pass                                                    |
| `on-success-subtle` on `success-subtle`                                                                                                                          | 13.27:1                                   | 4.5:1 pass                                                    |
| `success` on `success-subtle`                                                                                                                                    | 5.02:1                                    | 4.5:1 pass                                                    |
| `warning` text on `canvas` / `surface` / `surface-raised` / `surface-overlay`                                                                                    | 6.33 / 6.49 / 5.64 / 5.29:1               | 4.5:1 pass                                                    |
| `on-warning` on `warning`                                                                                                                                        | 6.49:1                                    | 4.5:1 pass                                                    |
| `on-warning-subtle` on `warning-subtle`                                                                                                                          | 13.25:1                                   | 4.5:1 pass                                                    |
| `warning` on `warning-subtle`                                                                                                                                    | 5.03:1                                    | 4.5:1 pass                                                    |
| `danger` text on `canvas` / `surface` / `surface-raised` / `surface-overlay`                                                                                     | 6.38 / 6.54 / 5.69 / 5.34:1               | 4.5:1 pass                                                    |
| `on-danger` on `danger`                                                                                                                                          | 6.54:1                                    | 4.5:1 pass                                                    |
| `on-danger-subtle` on `danger-subtle`                                                                                                                            | 12.77:1                                   | 4.5:1 pass                                                    |
| `danger` on `danger-subtle`                                                                                                                                      | 5.14:1                                    | 4.5:1 pass                                                    |
| `text-disabled` on `surface-disabled` / `canvas`                                                                                                                 | 2.44 / 3.09:1                             | exempt (disabled)                                             |
| `text-muted` (switch handle) vs `surface-raised+hover` / `surface-raised+pressed`                                                                                | 7.28 / 6.89:1                             | 3:1 pass                                                      |
| `text` (text field value, label, hover outline) on `surface`                                                                                                     | 17.07:1                                   | 4.5:1 pass                                                    |
| `text-muted` (text field placeholder, helper, icons) on `surface`                                                                                                | 9.34:1                                    | 4.5:1 pass                                                    |
| `text-muted` (icon button icon) vs `canvas+hover` / `surface+hover` / `surface-overlay+hover` / `canvas+pressed` / `surface+pressed` / `surface-overlay+pressed` | 8.13 / 8.34 / 6.86 / 7.66 / 7.87 / 6.50:1 | 3:1 pass                                                      |
| `on-action-subtle` on `action-subtle` (tonal container)                                                                                                          | 13.24:1                                   | 4.5:1 pass                                                    |
| `on-action-subtle` on `action-subtle+hover` / `action-subtle+pressed`                                                                                            | 11.98 / 11.35:1                           | 4.5:1 pass                                                    |
| `action` (selected tonal toggle) vs `action-subtle`                                                                                                              | 4.98:1                                    | 3:1 pass                                                      |
| `action-subtle` (tonal container edge) vs `canvas` / `surface` / `surface-raised` / `surface-overlay`                                                            | 1.26 / 1.29 / 1.13 / 1.06:1               | 3:1 known failure (by design, content identifies the control) |
| `text-inverse` on `surface-inverse`                                                                                                                              | 11.65:1                                   | 4.5:1 pass                                                    |
| `action-inverse` on `surface-inverse`                                                                                                                            | 7.73:1                                    | 4.5:1 pass                                                    |

Dark theme:

| Pair                                                                                                                                                             | Ratio                                     | Requirement                                                   |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | ------------------------------------------------------------- |
| `on-action` on `action` (primary rest)                                                                                                                           | 7.71:1                                    | 4.5:1 pass                                                    |
| `on-action` on `action-hover`                                                                                                                                    | 10.20:1                                   | 4.5:1 pass                                                    |
| `on-action` on `action-active`                                                                                                                                   | 11.57:1                                   | 4.5:1 pass                                                    |
| `action` text on `canvas` / `surface` / `surface-raised` / `surface-overlay`                                                                                     | 10.91 / 11.33 / 9.56 / 8.42:1             | 4.5:1 pass                                                    |
| `action` fill boundary vs `canvas` / `surface` / `surface-raised` / `surface-overlay`                                                                            | 10.91 / 11.33 / 9.56 / 8.42:1             | 3:1 pass                                                      |
| `action-hover` on `canvas+hover` / `surface+hover` / `surface-raised+hover` / `surface-overlay+hover`                                                            | 12.42 / 13.13 / 10.60 / 9.29:1            | 4.5:1 pass                                                    |
| `action-active` on `canvas+pressed` / `surface+pressed` / `surface-raised+pressed` / `surface-overlay+pressed`                                                   | 12.92 / 13.66 / 10.95 / 9.56:1            | 4.5:1 pass                                                    |
| `border-strong` vs `canvas+hover` / `surface+hover` / `surface-raised+hover` / `surface-overlay+hover`                                                           | 5.05 / 5.35 / 4.32 / 3.78:1               | 3:1 pass                                                      |
| `action` (pressed border) vs `canvas+pressed` / `surface+pressed` / `surface-raised+pressed` / `surface-overlay+pressed`                                         | 8.62 / 9.11 / 7.30 / 6.37:1               | 3:1 pass                                                      |
| `action` (checkbox) vs `canvas+hover` / `surface+hover` / `surface-raised+hover` / `surface-overlay+hover`                                                       | 9.39 / 9.94 / 8.02 / 7.02:1               | 3:1 pass                                                      |
| `border-strong` vs `canvas+pressed` / `surface+pressed` / `surface-raised+pressed` / `surface-overlay+pressed`                                                   | 4.64 / 4.90 / 3.93 / 3.43:1               | 3:1 pass                                                      |
| `border-strong` vs `canvas` / `surface` / `surface-raised` / `surface-overlay`                                                                                   | 5.87 / 6.10 / 5.14 / 4.53:1               | 3:1 pass                                                      |
| `focus` ring vs `canvas` / `surface` / `surface-raised` / `surface-overlay`                                                                                      | 10.91 / 11.33 / 9.56 / 8.42:1             | 3:1 pass                                                      |
| `text` on `canvas` / `surface-raised` / `surface-overlay`                                                                                                        | 14.35 / 12.57 / 11.08:1                   | 4.5:1 pass                                                    |
| `text-muted` on `canvas` / `surface-raised` / `surface-overlay`                                                                                                  | 10.91 / 9.56 / 8.42:1                     | 4.5:1 pass                                                    |
| `info` text on `canvas` / `surface` / `surface-raised` / `surface-overlay`                                                                                       | 10.90 / 11.32 / 9.56 / 8.42:1             | 4.5:1 pass                                                    |
| `on-info` on `info`                                                                                                                                              | 7.71:1                                    | 4.5:1 pass                                                    |
| `on-info-subtle` on `info-subtle`                                                                                                                                | 7.25:1                                    | 4.5:1 pass                                                    |
| `info` on `info-subtle`                                                                                                                                          | 5.48:1                                    | 4.5:1 pass                                                    |
| `success` text on `canvas` / `surface` / `surface-raised` / `surface-overlay`                                                                                    | 10.93 / 11.35 / 9.58 / 8.44:1             | 4.5:1 pass                                                    |
| `on-success` on `success`                                                                                                                                        | 7.76:1                                    | 4.5:1 pass                                                    |
| `on-success-subtle` on `success-subtle`                                                                                                                          | 7.21:1                                    | 4.5:1 pass                                                    |
| `success` on `success-subtle`                                                                                                                                    | 5.46:1                                    | 4.5:1 pass                                                    |
| `warning` text on `canvas` / `surface` / `surface-raised` / `surface-overlay`                                                                                    | 10.92 / 11.34 / 9.57 / 8.43:1             | 4.5:1 pass                                                    |
| `on-warning` on `warning`                                                                                                                                        | 7.70:1                                    | 4.5:1 pass                                                    |
| `on-warning-subtle` on `warning-subtle`                                                                                                                          | 7.24:1                                    | 4.5:1 pass                                                    |
| `warning` on `warning-subtle`                                                                                                                                    | 5.49:1                                    | 4.5:1 pass                                                    |
| `danger` text on `canvas` / `surface` / `surface-raised` / `surface-overlay`                                                                                     | 10.89 / 11.31 / 9.54 / 8.41:1             | 4.5:1 pass                                                    |
| `on-danger` on `danger`                                                                                                                                          | 7.66:1                                    | 4.5:1 pass                                                    |
| `on-danger-subtle` on `danger-subtle`                                                                                                                            | 7.17:1                                    | 4.5:1 pass                                                    |
| `danger` on `danger-subtle`                                                                                                                                      | 5.34:1                                    | 4.5:1 pass                                                    |
| `text-disabled` on `surface-disabled` / `canvas`                                                                                                                 | 2.70 / 4.08:1                             | exempt (disabled)                                             |
| `text-muted` (switch handle) vs `surface-raised+hover` / `surface-raised+pressed`                                                                                | 8.02 / 7.30:1                             | 3:1 pass                                                      |
| `text` (text field value, label, hover outline) on `surface`                                                                                                     | 14.90:1                                   | 4.5:1 pass                                                    |
| `text-muted` (text field placeholder, helper, icons) on `surface`                                                                                                | 11.33:1                                   | 4.5:1 pass                                                    |
| `text-muted` (icon button icon) vs `canvas+hover` / `surface+hover` / `surface-overlay+hover` / `canvas+pressed` / `surface+pressed` / `surface-overlay+pressed` | 9.39 / 9.93 / 7.02 / 8.62 / 9.11 / 6.37:1 | 3:1 pass                                                      |
| `on-action-subtle` on `action-subtle` (tonal container)                                                                                                          | 7.19:1                                    | 4.5:1 pass                                                    |
| `on-action-subtle` on `action-subtle+hover` / `action-subtle+pressed`                                                                                            | 6.09 / 5.68:1                             | 4.5:1 pass                                                    |
| `action` (selected tonal toggle) vs `action-subtle`                                                                                                              | 5.45:1                                    | 3:1 pass                                                      |
| `action-subtle` (tonal container edge) vs `canvas` / `surface` / `surface-raised` / `surface-overlay`                                                            | 2.00 / 2.08 / 1.75 / 1.54:1               | 3:1 known failure (by design, content identifies the control) |
| `text-inverse` on `surface-inverse`                                                                                                                              | 10.17:1                                   | 4.5:1 pass                                                    |
| `action-inverse` on `surface-inverse`                                                                                                                            | 4.97:1                                    | 4.5:1 pass                                                    |

## Component acceptance criteria

A component is ready for adoption when it has:

- a clear purpose and semantic markup;
- documented anatomy and content rules;
- responsive behavior and realistic-content examples;
- relevant interaction and validation states;
- visible keyboard focus and accessible names;
- semantic token bindings;
- verified rendering and contrast in both the light and the dark theme;
- verified rendering right-to-left, using logical properties only;
- Storybook or equivalent usage examples;
- a review against the `practical-ui-foundations` skill.

## Next build sequence

Establish tokens first, then primitives (Text, Stack, Inline, Surface), then controls (Button, Input, Select), then patterns (Form, Notice, Data table, Navigation). Each component is built HTML/CSS layer first, then the Web Component on top of it. Add Figma assets and React adapters after the Web Component contracts are stable.

## Book-derived KPZI decisions

- Use semantic colour roles and test contrast; never rely on colour alone for status or affordance.
- Use a 12-column page grid where appropriate, a 4px spacing base, and named type roles with readable measures.
- Keep action hierarchy to primary, secondary, and tertiary weights, with one primary action per meaningful context.
- Prefer single-column forms, visible labels, explicit required/optional status, conventional controls, and deliberate validation timing.
- Treat copy, empty/loading/error states, responsive behavior, and real-content stress as part of component quality.

## Unresolved decisions

Each item is tracked in a GitHub issue labelled `decision`, where it is discussed and closed. When one is decided, the closing PR updates this file and the affected component docs.

- **Danger / destructive action treatment.** No danger Button variant yet. The `danger` colour roles exist (M3 error, with `on-danger` and contrast recorded), but there are no `danger-hover` or `danger-active` tokens. Decide whether destructive actions get a variant or use the existing weights plus confirmation and undo. [#4](https://github.com/maikel-bakker/kpz-design-system/issues/4)
- **High contrast.** Light and dark exist; a high-contrast theme does not. Forced-colors behaviour is relied on (outline focus, real borders) but not yet tested in Windows High Contrast. [#5](https://github.com/maikel-bakker/kpz-design-system/issues/5)
- **Fonts for other scripts.** Noto Sans does not cover Arabic, Hebrew or CJK, which fall back to the system face. [#61](https://github.com/maikel-bakker/kpz-design-system/issues/61)
- **Tertiary affordance.** Tertiary (M3 text) relies on colour and position to read as interactive at rest. Decide whether context is sufficient or whether a non-colour cue (underline) is needed in some placements. [#9](https://github.com/maikel-bakker/kpz-design-system/issues/9)
- **Visual regression testing.** Nothing catches a rendering regression in either theme; only behaviour is tested. [#34](https://github.com/maikel-bakker/kpz-design-system/issues/34)
- **Browser support.** No written support policy, and all tests run in Chromium only. [#35](https://github.com/maikel-bakker/kpz-design-system/issues/35)
- **Server rendering.** The Web Components render in the browser only; server-rendered use is undocumented. [#37](https://github.com/maikel-bakker/kpz-design-system/issues/37)

## Resolved decisions

- **2026-12-19: Form validation errors come from the app.** A form control shows an error only when the app sets `error`; native constraints block submission and set `validity` but are never shown or announced on their own, and `aria-invalid` is not `true` until `error` is set. Recommended pattern: validate on submit, move focus to the first invalid field, then update errors live as each field is fixed. Rules: "Form validation". [#80](https://github.com/maikel-bakker/kpz-design-system/issues/80)
- **2026-12-19: Overlay positioning.** Menus, tooltips and popovers use CSS anchor positioning (`anchor-name`, `position-anchor`, `position-try`) with the native Popover API for the top layer, for now. An exception to the browser support policy ([#35](https://github.com/maikel-bakker/kpz-design-system/issues/35)); older browsers are handled in [#118](https://github.com/maikel-bakker/kpz-design-system/issues/118). The anchor and the positioned element stay in the same tree scope, and anchoring goes through one `src/core` helper so the fallback can slot in. Rules: "Shape and elevation". [#98](https://github.com/maikel-bakker/kpz-design-system/issues/98)
- **2026-12-19: Filled icons on demand.** Fill 1 forms only for icons used to show selection or a toggled state, starting with `favorite`, `home`, `person`, `settings`, `info` and `check-circle`, as separate icons named `<name>-filled` from the same Material Symbols Rounded release, fetched by `npm run icons -- --fetch` from an `icons.json` entry with `"fill": true`, and imported one by one. Components that show selection swap to the filled glyph when selected, a non-colour cue for toggles. Icon button's selected-icon API is open in [#108](https://github.com/maikel-bakker/kpz-design-system/issues/108). [#101](https://github.com/maikel-bakker/kpz-design-system/issues/101)
- **2026-12-19: Subtle action colour.** New semantic colours `action-subtle` and `on-action-subtle` from the M3 baseline secondary container and on-secondary-container (light `#E8DEF8` / `#1D192B`, dark `#4A4458` / `#E8DEF8`), on new `purple-variant-10|30|90` primitives (the M3 secondary palette). `on-action-subtle` meets 4.5:1 on the container at rest, hover and pressed in both themes; the container is below 3:1 against the page by design and recorded as such. The icon button's tonal variant moves from `surface-raised` to it; selected filter chips ([#114](https://github.com/maikel-bakker/kpz-design-system/issues/114)) and the navigation indicator use it from the start. Rules: "Colour". [#100](https://github.com/maikel-bakker/kpz-design-system/issues/100)
- **2026-12-19: Inverse colours.** New semantic colours `surface-inverse`, `text-inverse` and `action-inverse` from the M3 baseline inverse surface, inverse on-surface and inverse primary (light `#322F35` / `#F5EFF7` / `#D0BCFF`, dark `#E6E0E9` / `#322F35` / `#6750A4`), on new `neutral-20` and `neutral-95` primitives. Text and action meet 4.5:1 on `surface-inverse` in both themes, which covers 3:1 for icons. The snackbar's action and close button use snackbar component tokens that alias these, rather than a new Button variant; plain tooltips reuse them later. Rules: "Colour". [#116](https://github.com/maikel-bakker/kpz-design-system/issues/116)
- **2026-12-18: Icon system.** Material Symbols Rounded (weight 400, fill 0, optical size 24) as a curated set of vendored SVGs and per-icon modules that register for a new `<kpzi-icon>` component (HTML/CSS class `.kpzi-icon`, Web Component, React adapter), chosen over an SVG sprite (ships the whole set; `<use>` does not cross shadow roots well) and a lighter stroke set (strays from M3). Size tokens `icon.size.sm|md|lg` (18, 24, 36px), Material names in kebab-case, `currentColor`, directional icons mirror right-to-left, and the accessible-name rules for icon-only controls. Button icon slots stay open in [#10](https://github.com/maikel-bakker/kpz-design-system/issues/10). [#3](https://github.com/maikel-bakker/kpz-design-system/issues/3)
- **2026-12-18: Breakpoints, layout grid and container widths.** The five Material 3 window size classes (compact, medium 600px, expanded 840px, large 1200px, extra-large 1600px) rather than a smaller set, so large screens get their own class from the start. Breakpoints are tokens plus documented literals in media queries, guarded by a unit test, rather than `@custom-media` (no build step for consumers) or JS constants. A 4/8/12 column grid with 16px/24px margins and gutters, exposed as current-class custom properties. Container widths sm/md/lg/xl match the breakpoints. Components use container queries; media queries are for page layout only. [#31](https://github.com/maikel-bakker/kpz-design-system/issues/31)
- **2026-12-18: State layers.** A hybrid: filled controls keep solid tonal hover and pressed steps; transparent controls use M3 state layers (`state-layer.hover` 0.08, `state-layer.pressed` 0.12) mixed with `color-mix()` in the HTML/CSS layer. Replaces `action-subtle`, `action-subtle-hover` and `action-subtle-active`, which were nearly invisible on `surface-raised` (1.01:1 light, 1.05:1 dark). [#14](https://github.com/maikel-bakker/kpz-design-system/issues/14), [#6](https://github.com/maikel-bakker/kpz-design-system/issues/6)
- **2026-12-18: No global styles.** KPZI styles only what it owns. `global.css` (a page reset) is removed from the package, and apps import `tokens.css` and `fonts.css`; Storybook keeps its own canvas styles in `.storybook/canvas.css`. Component CSS selects only `.kpzi-*` classes and depends on `tokens.css` alone, enforced by Stylelint and `src/foundations/isolation.test.ts`. The stylesheets sit in the `kpzi.tokens` and `kpzi.components` cascade layers, so app styles win; an unlayered app reset therefore also beats the plain-HTML classes, which apps avoid with `@layer reset, kpzi;`. No opt-in base stylesheet: the page is the app's. Rules: "No global styles" in AGENTS.md. [#63](https://github.com/maikel-bakker/kpz-design-system/issues/63)
- **2026-12-18: Elevation, layering and scrim.** Elevation is a shadow and a surface tone together: `elevation-1` to `elevation-5` are the M3 shadow levels in both themes, and overlays sit on the new `surface-overlay` (M3 surface-container-high), which carries the elevation in dark. `scrim` is black at 32% in light and 50% in dark. Overlays use the top layer (native `<dialog>` with `showModal()`, the `popover` attribute) instead of a z-index scale; only in-page stacking has tokens (`layer-raised`, `layer-sticky`). Elevated surfaces keep a transparent border that forced-colors mode draws. Chosen over shadow-only (menus barely lift in dark), tone-only in dark, M3's 32% scrim in dark, and a full z-index scale. Rules: "Shape and elevation". [#30](https://github.com/maikel-bakker/kpz-design-system/issues/30)
- **2026-12-18: Status colours.** Four statuses (`info`, `success`, `warning`, `danger`), each with `<status>`, `on-<status>`, `<status>-subtle` and `on-<status>-subtle` in both themes. `danger` is the M3 baseline error palette; the others are M3 custom colours harmonized towards the primary, chosen over unharmonized hues for a more unified look, with the known trade-off that `info` sits close to `action`. All pairs meet 4.5:1 and are in the contrast record. The provisional `green-*`, `amber-*` and `red-*` primitives are replaced by tonal `red-`, `green-`, `orange-` and `blue-` primitives. [#16](https://github.com/maikel-bakker/kpz-design-system/issues/16), [#11](https://github.com/maikel-bakker/kpz-design-system/issues/11)
- **2026-12-18: Typography scale.** Twelve roles with the Material 3 sizes and KPZI names (display, heading-xl to heading-sm, title, body, body-sm, label, label-sm, caption, code) rather than M3's fifteen names; Noto Sans Mono, self-hosted, for code; `measure.body` 65ch. The `font.line-height.label` primitive became `font.line-height.sm`. [#29](https://github.com/maikel-bakker/kpz-design-system/issues/29)
- **2026-12-18: Typeface.** Noto Sans, self-hosted in the package (`fonts.css`, `dist/fonts/`) with no requests to Google Fonts, chosen over Roboto, Roboto Flex and the system stack for its script coverage. Fonts for scripts it does not cover are open in [#61](https://github.com/maikel-bakker/kpz-design-system/issues/61). [#13](https://github.com/maikel-bakker/kpz-design-system/issues/13)
- **2026-12-18: Brand palette.** KPZI keeps the Material 3 baseline palette (purple primary `#6750A4`, M3 neutrals) as its brand palette, rather than M3 palettes generated from the logo's rind purple or magenta. The primitives are no longer provisional; status hues stay open in [#16](https://github.com/maikel-bakker/kpz-design-system/issues/16) and [#11](https://github.com/maikel-bakker/kpz-design-system/issues/11). [#12](https://github.com/maikel-bakker/kpz-design-system/issues/12)
- **2026-12-18: Accessibility checks fail tests.** The a11y addon runs with `test: 'error'`, so an axe violation fails `npm run test-storybook` and CI. Every story runs in a light and a dark Chromium (`vitest.config.ts`), so the checks cover both themes. An exception turns off one axe rule per story, with the reason next to it. Right-to-left is not run through axe: its checks do not depend on direction. [#33](https://github.com/maikel-bakker/kpz-design-system/issues/33)
- **2026-12-18: Right-to-left.** All source CSS uses logical properties and values, enforced by Stylelint (left/right properties and values and 4-value shorthands are rejected; width, height, top and bottom stay allowed). Storybook has a Direction toolbar, and every story is reviewed right-to-left. Interaction tests run right-to-left only for components whose behaviour depends on direction; icon mirroring is part of the icon system ([#3](https://github.com/maikel-bakker/kpz-design-system/issues/3)). Rules: "Right-to-left" in AGENTS.md. [#36](https://github.com/maikel-bakker/kpz-design-system/issues/36)
- **2026-12-18: Token build pipeline.** `src/tokens/tokens.json` (moved from `.agents/design-system/`, converted to the DTCG `$`-keys) is the only source; `scripts/build-tokens.mjs` generates `src/styles/tokens.css`, and `npm run lint` fails on drift. A small script rather than Style Dictionary, because CSS is the only output and its `light-dark()` and typography rules need custom code either way; revisit if more outputs are needed. [#15](https://github.com/maikel-bakker/kpz-design-system/issues/15)
- **2026-12-18: Motion scale.** Durations `fast` 100ms, `normal` 200ms, `moderate` 300ms and `slow` 400ms (t-shirt names kept, so existing tokens stay); Material 3's `standard`, `standard-enter`, `standard-exit`, `emphasized-enter` and `emphasized-exit` curves; reduced motion keeps every duration at 0ms rather than an opacity-only fade; `@starting-style` and `transition-behavior: allow-discrete` are allowed for enter and exit, degrading to an instant change. [#32](https://github.com/maikel-bakker/kpz-design-system/issues/32)
