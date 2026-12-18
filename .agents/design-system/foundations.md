# Karpouzi foundations

This is the initial KPZI foundation contract. It uses the Practical UI approach as a reference point while keeping the system's rules, naming, and implementation decisions owned by Karpouzi.

The consumer-facing version is the **Foundations** section in Storybook (`src/foundations/*.mdx`). Its tables, swatches and contrast record are read from [tokens.json](../../src/tokens/tokens.json), so they follow token changes on their own; prose changes here that matter to consumers also go there.

The chapter-by-chapter digest is maintained in [the Practical UI foundations reference](../skills/practical-ui-foundations/references/practical-ui-digest.md). This document is the shorter system-level contract; the reference is the working guidance for implementation and review.

## Visual reference

Visual reference: Material 3 (look and feel, purple primary). The brand palette is the M3 baseline palette itself: the purple primary (`#6750A4` light, `#D0BCFF` dark) and its neutral tones, chosen over palettes generated from the logo colours ([#12](https://github.com/maikel-bakker/kpz-design-system/issues/12)). KPZI keeps its own semantic names, rules and accessibility requirements; M3 is a reference, not a dependency.

- Palette primitives use the M3 baseline tonal values (`purple-40` #6750A4 primary, M3 baseline neutrals and neutral variants). Primitive names carry the M3 tone number.
- Components follow the M3 shape and type feel (fully rounded buttons, label-large type), but KPZI rules win where they differ: 44px default target, three action weights, solid contrast-checked state colours, Practical UI hierarchy rules.
- No M3 library, package or role names are consumed. The mapping below is documentation only.

| KPZI semantic token                                              | M3 baseline role                                            | Value                       |
| ---------------------------------------------------------------- | ----------------------------------------------------------- | --------------------------- |
| `canvas`                                                         | surface                                                     | #FFFBFE                     |
| `surface`                                                        | surface-container-lowest                                    | #FFFFFF                     |
| `surface-raised`                                                 | surface-container                                           | #F3EDF7                     |
| `surface-disabled`                                               | on-surface at 12% (solid approximation)                     | #E6E0E9                     |
| `text`                                                           | on-surface                                                  | #1D1B20                     |
| `text-muted`                                                     | on-surface-variant                                          | #49454F                     |
| `text-disabled`                                                  | on-surface at 38% (solid approximation)                     | #938F99                     |
| `border`                                                         | outline-variant                                             | #CAC4D0                     |
| `border-strong`                                                  | outline                                                     | #79747E                     |
| `action`                                                         | primary                                                     | #6750A4                     |
| `on-action`                                                      | on-primary                                                  | #FFFFFF                     |
| `action-hover` / `action-active`                                 | primary tones 30 / 20 (replaces hover/pressed state layers) | #4F378B / #381E72           |
| `action-subtle` / `action-subtle-hover` / `action-subtle-active` | primary tones 95 / 90 (primary-container) / 80              | #F6EDFF / #EADDFF / #D0BCFF |
| `focus`                                                          | primary                                                     | #6750A4                     |

Dark theme (M3 baseline dark scheme, same purple primary):

| KPZI semantic token                                              | M3 baseline dark role                                       | Value                       |
| ---------------------------------------------------------------- | ----------------------------------------------------------- | --------------------------- |
| `canvas`                                                         | surface                                                     | #141218                     |
| `surface`                                                        | surface-container-lowest                                    | #0F0D13                     |
| `surface-raised`                                                 | surface-container                                           | #211F26                     |
| `surface-disabled`                                               | on-surface at 12% (solid approximation, neutral 22)         | #36343B                     |
| `text`                                                           | on-surface                                                  | #E6E0E9                     |
| `text-muted`                                                     | on-surface-variant                                          | #CAC4D0                     |
| `text-disabled`                                                  | on-surface at 38% (solid approximation, neutral variant 50) | #79747E                     |
| `border`                                                         | outline-variant                                             | #49454F                     |
| `border-strong`                                                  | outline                                                     | #938F99                     |
| `action`                                                         | primary                                                     | #D0BCFF                     |
| `on-action`                                                      | on-primary                                                  | #381E72                     |
| `action-hover` / `action-active`                                 | primary tones 90 / 95                                       | #EADDFF / #F6EDFF           |
| `action-subtle` / `action-subtle-hover` / `action-subtle-active` | primary tones 10 / 20 / 30 (primary-container)              | #21005D / #381E72 / #4F378B |
| `focus`                                                          | primary                                                     | #D0BCFF                     |
| `success` / `warning` / `danger`                                 | provisional, not M3                                         | #4ADE80 / #FBBF24 / #F87171 |

KPZI keeps semantic names rather than M3 role names because the semantic names describe purpose in KPZI terms (canvas, action, text-muted) and stay valid if the visual reference changes. KPZI uses solid tonal steps for hover and pressed instead of M3's translucent state layers so every state has a fixed, testable contrast ratio and themes can re-map them directly.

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

### Typography

Define roles rather than styling arbitrary text: display, heading, body, label, caption, and code. Every role needs size, weight, line-height, and maximum measure guidance.

The typeface is **Noto Sans**, self-hosted by `src/styles/fonts.css`, which apps import next to `tokens.css`: one variable file per script subset covers every weight, and the browser downloads a subset only when the page uses it, about 36 KB for a Latin page. It loads with `font-display: swap` over the system UI face. It covers Latin, Greek, Cyrillic, Vietnamese and Devanagari; other scripts use the system face for now [#61](https://github.com/maikel-bakker/kpz-design-system/issues/61). Upright only: there is no italic style yet. The `code` role uses Noto Sans Mono, self-hosted the same way.

The roles follow the Material 3 type scale with KPZI names: `display` (45/52), `heading-xl` (32/40), `heading-lg` (28/36), `heading-md` (24/32), `heading-sm` (22/28), `title` (16/24 medium), `body` (16, unitless 1.5), `body-sm` (14/20), `label` (14/20 medium), `label-sm` (12/16 medium), `caption` (12/16) and `code` (14/20 mono). Sizes and line heights are `rem` primitives (`font.size.xs` to `4xl`, `font.line-height.xs` to `4xl`, paired by name). The heading level is semantic HTML and chosen independently of the visual role. `measure.body` (65ch) caps running text as `max-inline-size` on text blocks, never on layout containers.

### Colour

Define palette primitives separately from semantic aliases. At minimum, aliases should cover canvas, surface, raised surface, text, muted text, border, focus, action, success, warning, danger, and info. Each status needs a non-colour cue when used in a meaningful state.

### Light and dark themes

KPZI ships a light and a dark theme, and both are first-class: every colour decision, component and pattern must work in both.

- Themes re-map only the semantic colour layer. Primitives and component tokens are theme-independent. Each semantic colour has a light and a dark value (`$value` and `$extensions.kpzi.darkValue` in `tokens.json`), emitted as `light-dark(<light>, <dark>)` in `tokens.css`.
- The page follows the operating system by default (`color-scheme: light dark` on `:root`). `data-kpzi-theme="light"` or `"dark"` forces a theme on `<html>` or on any element for a scoped section. Components need no theme code: values resolve where they are used, including inside shadow roots.
- Dark is not inverted light. It uses the M3 dark tones: dark neutral surfaces, lighter (tone 80) action colour with dark (tone 20) text on filled actions.
- Hover and pressed move away from the canvas in both themes: darker in light (tones 30, 20), lighter in dark (tones 90, 95). Subtle fills move from near the canvas toward the action colour (light 95, 90, 80; dark 10, 20, 30).
- Raised surfaces are lighter than the canvas in dark, as elevation. `surface` (container-lowest) is darker than the canvas, following the M3 roles.
- Every contrast pair is recorded for both themes, and a token change re-runs both records.
- Requires `light-dark()` (Chrome/Edge 123, Firefox 120, Safari 17.5). Older browsers get no semantic colours.

### Shape and elevation

Use a small radius scale and restrained elevation. Borders and surface contrast should do most of the grouping work; shadows should communicate layering, not decorate every card.

## Token naming and layers

- Source of truth: [`src/tokens/tokens.json`](../../src/tokens/tokens.json), in the [Design Tokens Community Group](https://www.designtokens.org/) format: `$value`, `$type` and `$description` on tokens, `$description` on groups. KPZI-only data (the dark value, M3 roles) lives under `$extensions.kpzi`. Values use the string form (`"16px"`, `"#6750A4"`) that design-token tools read today. The package publishes the file as `@kpzi/design-system/tokens.json`.
- `src/styles/tokens.css` is generated from it by `scripts/build-tokens.mjs` (`npm run tokens`), inside the `kpzi.tokens` cascade layer. With `fonts.css` (`@font-face` only), it is the only global KPZI CSS: custom properties and `color-scheme` on `:root`. KPZI ships no page styles or reset. Never edit it by hand. `npm run lint` (pre-commit hook and CI) fails when it is out of date, and the generator fails on unresolved references and on a semantic colour without a dark value. A group's `$description` becomes the comment above its block.
- CSS custom properties follow `--kpzi-<group>-<name>`, where the group is the top-level token group and the name is the path below it joined with hyphens: `--kpzi-color-action`, `--kpzi-space-4`, `--kpzi-radius-md`, `--kpzi-focus-ring-width`, `--kpzi-control-height-md`, `--kpzi-type-label`, `--kpzi-motion-duration-fast`.
- The `color.semantic.*` layer drops the `semantic` segment in CSS (`color.semantic.action` becomes `--kpzi-color-action`).
- Palette primitives are emitted as `--kpzi-palette-*` so they cannot be confused with semantic colour. Components never reference `--kpzi-palette-*`.
- Component tokens are `--kpzi-<component>-<variant|size>-<property>[-<state>]`, for example `--kpzi-button-secondary-text-hover`, `--kpzi-button-sm-min-height`. They alias semantic tokens only.
- Names describe role, not appearance (`action-subtle`, not `purple-light`). State suffixes are `-hover`, `-active` (pressed) and `-disabled`; focus uses the shared focus ring tokens.
- Typography roles expose longhand parts (`-family`, `-size`, `-weight`, `-line-height`) and a `font` shorthand (`--kpzi-type-label`). Font sizes and label line height use `rem` so they follow user text-size settings.
- Themes override the semantic layer. Component tokens are declared at `:root`, but `light-dark()` stays unresolved through `var()` and picks its value from the `color-scheme` of the element that uses it. So `data-kpzi-theme` works on `<html>` or on any section, including the shadow roots inside it, with no re-declared component tokens (tested in `src/foundations/themes.test.ts`).

## CSS class naming (HTML/CSS layer)

- Each component's visual styles are a standalone HTML/CSS layer (see "Component layers" in `AGENTS.md`). Its classes use BEM with the `kpzi-` prefix: block `.kpzi-<component>`, modifier `.kpzi-<component>--<modifier>`, element `.kpzi-<component>__<element>`. Example: `.kpzi-button`, `.kpzi-button--primary`, `.kpzi-button--sm`, `.kpzi-button__spinner`.
- The bare block is the default variant and size, so `.kpzi-button` alone is a secondary, md button. Explicit default modifiers (`--secondary`, `--md`) are also accepted.
- Modifier names match the Web Component's attribute values (`variant="primary"` becomes `--primary`, `full-width` becomes `--full-width`).
- No state classes: states come from native semantics and ARIA (`:disabled`, `[aria-busy='true']`, `[aria-invalid='true']`, `[aria-pressed='true']`).
- Class names never encode appearance (`--primary`, not `--purple`).

## Motion

- Durations: `--kpzi-motion-duration-fast` 100ms for control state changes (hover, pressed, colour), `--kpzi-motion-duration-normal` 200ms for small reveals. Easing: `--kpzi-motion-easing-standard` `cubic-bezier(0.2, 0, 0, 1)` (M3 standard).
- Under `prefers-reduced-motion: reduce` every duration token resolves to 0ms at `:root`. Components must use the duration tokens rather than literal durations so the override applies automatically.
- Do not animate layout (size, position) for control state changes; transition colour, background and border only. Focus rings appear immediately. No ripple effect.

## Action hierarchy and Button tokens

- Three action weights only, one primary per meaningful context:
  - **primary** = M3 filled: `action` fill, `on-action` text.
  - **secondary** = M3 outlined: no fill, `action` text, 1px `border-strong` (M3 outline) border.
  - **tertiary** = M3 text: no fill or border, `action` text.
- Secondary is outlined rather than tonal because the outline gives a non-colour boundary (3:1 against every validated surface), keeps a clear visual step between the three weights, and needs no additional secondary-container palette. A tonal fill (`primary-container`) reads close to a hovered filled button and weakens the hierarchy.
- States: primary hover and pressed step the fill darker (`action-hover`, `action-active`). Secondary and tertiary hover add an `action-subtle` fill with `action-hover` text; pressed uses `action-subtle-active` with `action-active` text. The secondary border becomes `action` when pressed because `border-strong` falls to 2.67:1 against the pressed fill.
- Shape and type: fully rounded (`radius-pill`), label `type.label` 14px / 500 / 20px (M3 label-large) for both sizes.
- Sizes: **md** (default) uses `control-height-md` 44px min height and `space-6` (24px) inline padding. **sm** uses `control-height-sm` 32px and `space-3` (12px) inline padding. Both define `padding-block` so wrapped labels do not touch the edge.
- Target size: md meets the 44px recommendation. sm is below 44px; it meets WCAG 2.2 SC 2.5.8 (24px minimum) on its own because it is 32px tall and the inline padding alone gives at least 24px width, but use it only in dense, pointer-first contexts with at least `space-2` between adjacent targets. Prefer md on touch layouts.
- Shared tokens: `gap` `space-2`, `border-width` `border-width-thin`, transition `motion-duration-fast` with `motion-easing-standard`. All variants keep a 1px border (same colour as the fill for primary, transparent for tertiary) so variants share identical dimensions and forced-colors mode can draw a boundary.
- Focus: 3px `focus-ring-color` outline with a 2px `focus-ring-offset`, drawn with `outline` on `:focus-visible` so it follows the pill shape and survives forced-colors mode. The ring sits on the parent surface, not on the fill.
- Disabled: primary uses `surface-disabled` fill; secondary keeps a `border` outline; tertiary has neither; all use `text-disabled`. Disabled controls are exempt from WCAG 1.4.3, so disabled must never be the only explanation. Prefer keeping the action enabled and explaining unmet requirements.
- Secondary and tertiary have no fill, so they are only valid on `canvas`, `surface` or `surface-raised` until other surfaces are validated.

### Contrast record (WCAG 2.x relative luminance)

The pairs and their requirements are data in `src/foundations/contrast.ts`, which the Colour page in Storybook renders. `npm run test-unit` (`src/foundations/contrast.test.ts`) checks every pair against its requirement in both themes, and checks that the tables below list the same pairs with the computed ratios. After a token change, update the ratios the test reports; to rely on a new pair, add it to `contrast.ts` and to both tables.

Light theme:

| Pair                                                              | Ratio                | Requirement                                |
| ----------------------------------------------------------------- | -------------------- | ------------------------------------------ |
| `on-action` on `action` (primary rest)                            | 6.44:1               | 4.5:1 pass                                 |
| `on-action` on `action-hover`                                     | 9.33:1               | 4.5:1 pass                                 |
| `on-action` on `action-active`                                    | 13.15:1              | 4.5:1 pass                                 |
| `action` text on `canvas` / `surface` / `surface-raised`          | 6.28 / 6.44 / 5.60:1 | 4.5:1 pass                                 |
| `action` fill boundary vs `canvas` / `surface` / `surface-raised` | 6.28 / 6.44 / 5.60:1 | 3:1 pass                                   |
| `action-hover` on `action-subtle` (secondary/tertiary hover)      | 8.21:1               | 4.5:1 pass                                 |
| `action-active` on `action-subtle-active` (pressed)               | 7.71:1               | 4.5:1 pass                                 |
| `action` on `action-subtle`                                       | 5.67:1               | 4.5:1 pass                                 |
| `border-strong` vs `canvas` / `surface` / `surface-raised`        | 4.44 / 4.55 / 3.96:1 | 3:1 pass                                   |
| `border-strong` vs `action-subtle` (hover)                        | 4.01:1               | 3:1 pass                                   |
| `border-strong` vs `action-subtle-active`                         | 2.67:1               | fails 3:1, so pressed border uses `action` |
| `focus` ring vs `canvas` / `surface` / `surface-raised`           | 6.28 / 6.44 / 5.60:1 | 3:1 pass                                   |
| `text` on `canvas` / `surface-raised`                             | 16.65 / 14.85:1      | 4.5:1 pass                                 |
| `text-muted` on `canvas` / `surface-raised`                       | 9.11 / 8.13:1        | 4.5:1 pass                                 |
| `text-disabled` on `surface-disabled` / `canvas`                  | 2.44 / 3.09:1        | exempt (disabled)                          |

Dark theme:

| Pair                                                              | Ratio                  | Requirement                                              |
| ----------------------------------------------------------------- | ---------------------- | -------------------------------------------------------- |
| `on-action` on `action` (primary rest)                            | 7.71:1                 | 4.5:1 pass                                               |
| `on-action` on `action-hover`                                     | 10.20:1                | 4.5:1 pass                                               |
| `on-action` on `action-active`                                    | 11.57:1                | 4.5:1 pass                                               |
| `action` text on `canvas` / `surface` / `surface-raised`          | 10.91 / 11.33 / 9.56:1 | 4.5:1 pass                                               |
| `action` fill boundary vs `canvas` / `surface` / `surface-raised` | 10.91 / 11.33 / 9.56:1 | 3:1 pass                                                 |
| `action-hover` on `action-subtle` (secondary/tertiary hover)      | 13.32:1                | 4.5:1 pass                                               |
| `action-active` on `action-subtle-active` (pressed)               | 8.21:1                 | 4.5:1 pass                                               |
| `action` on `action-subtle`                                       | 10.08:1                | 4.5:1 pass                                               |
| `border-strong` vs `canvas` / `surface` / `surface-raised`        | 5.87 / 6.10 / 5.14:1   | 3:1 pass                                                 |
| `border-strong` vs `action-subtle` (hover)                        | 5.42:1                 | 3:1 pass                                                 |
| `border-strong` vs `action-subtle-active`                         | 2.94:1                 | fails 3:1, so pressed border uses `action` (as in light) |
| `focus` ring vs `canvas` / `surface` / `surface-raised`           | 10.91 / 11.33 / 9.56:1 | 3:1 pass                                                 |
| `text` on `canvas` / `surface-raised`                             | 14.35 / 12.57:1        | 4.5:1 pass                                               |
| `text-muted` on `canvas` / `surface-raised`                       | 10.91 / 9.56:1         | 4.5:1 pass                                               |
| `text-disabled` on `surface-disabled` / `canvas`                  | 2.70 / 4.08:1          | exempt (disabled)                                        |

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

- **Danger / destructive action treatment.** No danger Button variant yet. `danger` (`red-600`) is not an M3 tone, has not been validated for text or fills, and has no `on-danger`, `danger-hover` or `danger-active` tokens. Decide whether destructive actions get their own variant (for example M3 error tones) or use existing weights plus confirmation and undo. [#4](https://github.com/maikel-bakker/kpz-design-system/issues/4)
- **High contrast.** Light and dark exist; a high-contrast theme does not. Forced-colors behaviour is relied on (outline focus, real borders) but not yet tested in Windows High Contrast. [#5](https://github.com/maikel-bakker/kpz-design-system/issues/5)
- **Dark status colours.** `green-400`, `amber-400` and `red-400` are provisional, not M3 tones, and not yet contrast-checked as text or fills. [#11](https://github.com/maikel-bakker/kpz-design-system/issues/11)
- **Hover fill visibility.** The subtle hover fill is faint against the canvas in both themes (dark `action-subtle` on `surface-raised` is 1.05:1). Text colour change and the outline carry the hover cue. [#6](https://github.com/maikel-bakker/kpz-design-system/issues/6)
- **Fonts for other scripts.** Noto Sans does not cover Arabic, Hebrew or CJK, which fall back to the system face. [#61](https://github.com/maikel-bakker/kpz-design-system/issues/61)
- **M3 state layers.** KPZI uses solid tonal hover and pressed colours rather than translucent state layers. Revisit only if a theme needs state layers over arbitrary surfaces. [#14](https://github.com/maikel-bakker/kpz-design-system/issues/14)
- **Tertiary affordance.** Tertiary (M3 text) relies on colour and position to read as interactive at rest. Decide whether context is sufficient or whether a non-colour cue (underline) is needed in some placements. [#9](https://github.com/maikel-bakker/kpz-design-system/issues/9)
- **Icon system not defined.** No icon sizes, stroke, naming or icon-only button rules yet. Icon-in-button sizing (M3 uses 18px) and accessible-name rules must be decided before Button gains icon slots. [#3](https://github.com/maikel-bakker/kpz-design-system/issues/3)
- **Remaining semantic colours.** `info` and status `on-*` / text variants are not defined; `success` and `warning` have not been contrast-checked. The light status hues (`green-600`, `amber-600`, `red-600`) are not derived from the M3 palette. [#16](https://github.com/maikel-bakker/kpz-design-system/issues/16)
- **Elevation and layering.** No shadow, elevation, layering or scrim tokens exist, in either theme. Decide levels, how elevation reads in dark and forced-colors mode, and whether layering relies on the top layer. [#30](https://github.com/maikel-bakker/kpz-design-system/issues/30)
- **Breakpoints and layout grid.** No breakpoint, grid, gutter or container-width tokens exist, although a 12-column grid is the stated direction. [#31](https://github.com/maikel-bakker/kpz-design-system/issues/31)
- **Motion for enter and exit.** Motion has two durations and one easing, enough for control state changes but not for menus, dialogs and toasts. [#32](https://github.com/maikel-bakker/kpz-design-system/issues/32)
- **Visual regression testing.** Nothing catches a rendering regression in either theme; only behaviour is tested. [#34](https://github.com/maikel-bakker/kpz-design-system/issues/34)
- **Browser support.** No written support policy, and all tests run in Chromium only. [#35](https://github.com/maikel-bakker/kpz-design-system/issues/35)
- **Server rendering.** The Web Components render in the browser only; server-rendered use is undocumented. [#37](https://github.com/maikel-bakker/kpz-design-system/issues/37)

## Resolved decisions

- **2026-12-18: No global styles.** KPZI styles only what it owns. `global.css` (a page reset) is removed from the package, and apps import `tokens.css` and `fonts.css`; Storybook keeps its own canvas styles in `.storybook/canvas.css`. Component CSS selects only `.kpzi-*` classes and depends on `tokens.css` alone, enforced by Stylelint and `src/foundations/isolation.test.ts`. The stylesheets sit in the `kpzi.tokens` and `kpzi.components` cascade layers, so app styles win; an unlayered app reset therefore also beats the plain-HTML classes, which apps avoid with `@layer reset, kpzi;`. No opt-in base stylesheet: the page is the app's. Rules: "No global styles" in AGENTS.md. [#63](https://github.com/maikel-bakker/kpz-design-system/issues/63)
- **2026-12-18: Typography scale.** Twelve roles with the Material 3 sizes and KPZI names (display, heading-xl to heading-sm, title, body, body-sm, label, label-sm, caption, code) rather than M3's fifteen names; Noto Sans Mono, self-hosted, for code; `measure.body` 65ch. The `font.line-height.label` primitive became `font.line-height.sm`. [#29](https://github.com/maikel-bakker/kpz-design-system/issues/29)
- **2026-12-18: Typeface.** Noto Sans, self-hosted in the package (`fonts.css`, `dist/fonts/`) with no requests to Google Fonts, chosen over Roboto, Roboto Flex and the system stack for its script coverage. Fonts for scripts it does not cover are open in [#61](https://github.com/maikel-bakker/kpz-design-system/issues/61). [#13](https://github.com/maikel-bakker/kpz-design-system/issues/13)
- **2026-12-18: Brand palette.** KPZI keeps the Material 3 baseline palette (purple primary `#6750A4`, M3 neutrals) as its brand palette, rather than M3 palettes generated from the logo's rind purple or magenta. The primitives are no longer provisional; status hues stay open in [#16](https://github.com/maikel-bakker/kpz-design-system/issues/16) and [#11](https://github.com/maikel-bakker/kpz-design-system/issues/11). [#12](https://github.com/maikel-bakker/kpz-design-system/issues/12)
- **2026-12-18: Accessibility checks fail tests.** The a11y addon runs with `test: 'error'`, so an axe violation fails `npm run test-storybook` and CI. Every story runs in a light and a dark Chromium (`vitest.config.ts`), so the checks cover both themes. An exception turns off one axe rule per story, with the reason next to it. Right-to-left is not run through axe: its checks do not depend on direction. [#33](https://github.com/maikel-bakker/kpz-design-system/issues/33)
- **2026-12-18: Right-to-left.** All source CSS uses logical properties and values, enforced by Stylelint (left/right properties and values and 4-value shorthands are rejected; width, height, top and bottom stay allowed). Storybook has a Direction toolbar, and every story is reviewed right-to-left. Interaction tests run right-to-left only for components whose behaviour depends on direction; icon mirroring is part of the icon system ([#3](https://github.com/maikel-bakker/kpz-design-system/issues/3)). Rules: "Right-to-left" in AGENTS.md. [#36](https://github.com/maikel-bakker/kpz-design-system/issues/36)
- **2026-12-18: Token build pipeline.** `src/tokens/tokens.json` (moved from `.agents/design-system/`, converted to the DTCG `$`-keys) is the only source; `scripts/build-tokens.mjs` generates `src/styles/tokens.css`, and `npm run lint` fails on drift. A small script rather than Style Dictionary, because CSS is the only output and its `light-dark()` and typography rules need custom code either way; revisit if more outputs are needed. [#15](https://github.com/maikel-bakker/kpz-design-system/issues/15)
