---
name: karpouzi-design-system
description: Build, review, document, or evolve the Karpouzi (KPZI) design system across Figma, tokens, Web Components, Storybook, and React adapters.
---

# Karpouzi Design System

Use this skill when creating or changing KPZI foundations, components, tokens, Figma assets, implementation contracts, Storybook coverage, or release tooling.

## Figma build gate

Every Figma build or visible design mutation must include a design review before the work is considered complete. Do not stop at “the nodes were created.”

After composing or editing a Figma artifact:

1. Capture the result at a useful, normal viewing scale. Inspect the component itself and, when applicable, a compact review/specimen frame showing its states and usage.
2. Check alignment: shared edges, optical centering, icon/text alignment, baseline relationships, and consistent placement across variants.
3. Check spacing: outer margins, internal padding, gaps, control-to-label spacing, and consistency with the token scale. Look for cramped content, accidental whitespace, clipping, and uneven rhythm.
4. Check typography: font family/style, size, weight, line height, wrapping, contrast, truncation, and horizontal/vertical text alignment. Pay particular attention to labels, buttons, inputs, and multi-line content.
5. Check scale and proportions: control heights, touch targets, icon sizes, corner radii, border weights, visual hierarchy, and whether the component feels appropriately sized for the web rather than a mobile-only or poster-scale canvas.
6. Check web behavior: realistic content length, text reflow, responsive width assumptions, flexible versus fixed sizing, states, keyboard/focus visibility, and whether the composition survives implementation as HTML/CSS.
7. Check consistency: semantic token bindings, light/dark behavior, state coverage, naming, and relationship to existing KPZI components. Do not introduce one-off raw values when a token exists.

If anything looks off, fix it and capture a post-fix screenshot. Record unresolved issues explicitly instead of silently accepting them.

## Review output

For each Figma build, report briefly:

- what was reviewed;
- whether alignment, spacing, typography, scale, and web context passed;
- defects fixed during review;
- remaining limitations or decisions needed.

Visual review does not replace accessibility testing. Confirm that focus, keyboard behavior, labels, contrast, reduced motion, and screen-reader semantics are also addressed in the component contract and implementation.

## Implementation order

Use a code-first workflow for KPZI. Define the foundations and semantic tokens, build the HTML/CSS layer (standalone `.kpzi-<name>` classes on native elements), build the Web Component API on top of it, validate behavior and visual quality in Storybook, and keep the documentation contract alongside the implementation. Keep React integrations as adapters.

Do not require Figma before implementation. Figma is a later design-system output and prototyping layer: once the code, tokens, component states, and usage guidance are mature, feed the validated system back into Figma for review, communication, and rapid prototyping. When Figma is introduced, it must reflect the established code contract rather than become a competing source of truth.

The current source-of-truth order is:

1. Semantic tokens and written design-system rules
2. HTML/CSS layer: component styles as standalone classes
3. Web Component APIs and behavior, rendering and adopting the HTML/CSS layer
4. Storybook specimens, interaction tests through component objects (`.agents/skills/interaction-testing/SKILL.md`), and visual QA
5. Documentation and usage guidance
6. React adapters
7. Figma library and prototypes, generated or synchronized after the preceding layers are stable

## Light and dark themes

Every KPZI change must work in both the light and the dark theme. The rules are in the "Light and dark themes" section of `AGENTS.md` and in `foundations.md`. In short: colours only from semantic tokens, which carry a light and a dark value (`light-dark()`); no theme-specific CSS in components; contrast recorded for both themes; every story reviewed and accessibility-checked in both (Storybook toolbar: Theme). A review or completion report must say what was checked in each theme.

## Component layers

Every component has three layers: HTML/CSS, then the Web Component, then the React adapter. The rules are in the "Component layers" section of `AGENTS.md`. In short: visual styles live only in the HTML/CSS layer (BEM classes, tokens only, no `:host` or other shadow-only selectors, usable without JavaScript); the Web Component renders those classes in its shadow root, adopts the same stylesheet and adds behavior plus host-only rules; React only adapts the Web Component. Verify that a plain-HTML specimen and the Web Component render identically.

Keep names, states, accessibility requirements, and usage guidance aligned across all layers. A component is not complete until its implementation, Storybook coverage, documentation, and accessibility behavior agree.

## KPZI foundation reference

For web UI decisions involving hierarchy, spacing, typography, colour semantics, content, states, or accessibility, also use [practical-ui-foundations](../practical-ui-foundations/SKILL.md). The current KPZI foundation contract is documented in [foundations.md](../../design-system/foundations.md).
