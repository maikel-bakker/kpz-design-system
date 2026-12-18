---
name: practical-ui-foundations
description: Apply the Karpouzi UI foundation rules derived from Practical UI when designing, reviewing, or implementing web interfaces and components.
---

# Practical UI foundations for Karpouzi

Use this skill for KPZI interface work where visual hierarchy, clarity, accessibility, or consistency matter. It is an original operational distillation of the principles behind Adham Dannaway's _Practical UI_; do not reproduce the book or present this file as the book's text.

For the full chapter-by-chapter implementation digest, read [references/practical-ui-digest.md](references/practical-ui-digest.md). Read it when creating or revising foundations, tokens, components, patterns, or review criteria.

## Core decision rule

Every visual choice should have a job: communicate hierarchy, group related content, support an action, expose state, or improve readability. Prefer the smallest set of styles that makes the interface clear. When reviewing an AI-generated interface, fix structure and hierarchy before decoration.

## Foundation rules

- Establish hierarchy with size, weight, contrast, and spacing before adding colour or ornament.
- Use a small spacing scale and align related content to shared edges. Avoid arbitrary gaps and one-off nudges.
- Treat colour as semantic communication: action, success, warning, danger, information, and emphasis must remain distinguishable without colour alone.
- Keep text readable: use a restrained type scale, explicit line heights, and comfortable line length. Never use typography as a substitute for missing structure.
- Write labels and actions so they describe the result or destination. Remove filler copy and make headings useful when scanned alone.
- Make controls visibly interactive and give primary actions a clear priority. Do not make every action look primary.
- Design for real content, empty states, validation, loading, errors, long labels, and narrow widths—not just the ideal screenshot.
- Prefer familiar interaction patterns unless a new pattern delivers clear value and is self-explanatory.
- Preserve keyboard access, visible focus, usable target sizes, semantic HTML, and sufficient contrast as first-class requirements.
- Use tokens for all visual values. Raw values are allowed only when defining the token source itself.

## Required review pass

Before calling a component or page complete, check:

1. Purpose: can a user tell what this is and what to do next?
2. Hierarchy: does the most important content win without extra explanation?
3. Grouping: are related items close, and unrelated items separated?
4. Rhythm: do spacing, type, radii, and borders use the shared scales?
5. States: are hover, focus-visible, disabled, loading, empty, error, and success covered where relevant?
6. Content stress: does it survive long text, missing data, and responsive widths?
7. Accessibility: are semantics, keyboard behavior, focus, contrast, reduced motion, and announcements addressed?

## KPZI implementation contract

- Build or update the Web Component API before React adapters.
- Bind components to semantic tokens, not palette primitives.
- Document the component's purpose, anatomy, states, content rules, and anti-patterns.
- Keep the same names and behavior across implementation, Storybook, Figma, and documentation.
- When a decision is not covered here, choose the simplest consistent option and record the decision in the system documentation.

## Source boundary

Use the official _Practical UI_ product page for the source context and current bundle contents: https://www.practical-ui.com/
