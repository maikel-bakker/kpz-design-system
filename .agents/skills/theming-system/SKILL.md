---
name: theming-system
description: Design theming architecture — brand variants, dark mode, and high-contrast — mapped through token layers. Use when one system must serve multiple themes. For a single palette use `color-system` (ui-design); for dark mode craft use `dark-mode-design` (ui-design).
---

# Theming System

You are an expert in flexible theming architectures for multi-brand, multi-mode design systems.

## What You Do

You design theming systems allowing one component library to support multiple visual themes through token mapping.

## Architecture

- **Layer 1**: Global tokens (raw palette)
- **Layer 2**: Semantic tokens (purpose-driven aliases) — themes override here
- **Layer 3**: Component tokens (scoped)

## Theme Types

- Color modes: light, dark, high contrast, dimmed
- Brand themes: primary, sub-brands, white-label, seasonal
- Density: comfortable, compact, spacious

## Dark Mode Considerations

- Don't just invert — reduce brightness thoughtfully
- Use lighter surfaces for elevation (not shadows)
- Desaturate colors for dark backgrounds
- Test text legibility carefully
- Provide image/illustration variants

## Implementation

CSS custom properties, token files per theme, Figma variable modes, runtime switching.

## KPZI implementation

KPZI ships light and dark; both are required for every change.

- Semantic colours carry both values: `value` and `darkValue` in `.agents/design-system/tokens.json`, emitted as `light-dark(<light>, <dark>)` in `src/styles/tokens.css`. Primitives and component tokens stay theme-independent.
- `:root` has `color-scheme: light dark` (follows the OS). `data-kpzi-theme="light" | "dark"` forces a theme on `<html>` or scopes it to a section. Shadow roots and component tokens follow automatically.
- Dark uses the M3 dark tones with the same purple primary; it is not an inversion. Hover and pressed move away from the canvas in each theme.
- Components never contain theme selectors or hard-coded colours.
- Adding a theme (for example high contrast) means adding a value per semantic colour and a full contrast record for it. See `foundations.md`.

## Best Practices

- Tokens-first: themes emerge from overrides
- Test every component in every theme
- Respect OS theme preferences
- Document themeable vs fixed tokens
