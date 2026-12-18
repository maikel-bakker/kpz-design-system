# Practical UI digest for KPZI

This is an original implementation digest of _Practical UI, 2nd Edition_ by Adham Dannaway. It translates the book's recurring ideas into Karpouzi decisions and review prompts. It is not a substitute for the source book and should not be expanded by copying its prose.

## 1. Fundamentals

Use the system to reduce usability risk, interaction cost, cognitive load, and inconsistency.

- Give every visual or interaction decision a reason tied to user understanding or task completion.
- Prefer familiar patterns and platform conventions unless a new pattern is clearly easier to learn.
- Prioritise the high-value 20% of the experience before polishing low-impact details.
- Treat accessibility, responsive behavior, interaction states, and content resilience as part of the design—not a final audit.
- Make the system itself reusable: predefined styles, modular components, and usage guidance should make the next decision faster and more consistent.
- Keep delivery cost and maintenance cost visible when choosing between alternatives.

KPZI check: can a reviewer explain the purpose of each major element, state, and token without appealing only to taste?

## 2. Less is more

Simplify by removing unnecessary information, styles, and choices while keeping important content visible or discoverable.

- Remove redundant labels, decorative treatments, and introductory copy.
- Use progressive disclosure for secondary detail, but never hide information required to make a safe or informed decision.
- Do not confuse visual minimalism with a simple experience; clarity and discoverability come first.
- Start at the smallest supported layout and expand deliberately for larger screens.
- Reduce choices where options do not meaningfully differ; group or sequence complex choices.

KPZI check: if an element is removed, does comprehension or task completion suffer? If yes, it is probably structural rather than decorative.

## 3. Colour

Colour is a semantic and hierarchical tool, not a decoration layer.

- Meet WCAG contrast expectations for text and non-decorative interface elements; target at least 4.5:1 for normal text and 3:1 for large text and meaningful graphical controls.
- Never use colour alone for status, errors, selection, links, or affordance. Pair it with text, shape, iconography, underline, border, or position.
- Reserve system/status colours for consistent meanings and validate them in every theme.
- Keep one primary brand hue for action and identity; vary lightness/saturation to build a compact, rule-governed palette.
- Prefer a small number of purposeful variations over a large undifferentiated palette. The token source may use five useful steps per hue as a starting point.
- Build dark themes by re-mapping semantic roles, not by mechanically inverting every primitive.
- Use opacity and translucent layers carefully for overlays and interaction states; verify contrast against every surface.
- Name colour tokens by role when consumed (`text-muted`, `surface-raised`, `action-hover`), not by appearance.
- Adjust imagery when it competes with text or conflicts with the surrounding palette.

KPZI check: can the interface still communicate status, focus, and action when viewed in grayscale or by a user with colour-vision deficiency?

## 4. Layout and spacing

Layout creates grouping, hierarchy, rhythm, and resilience.

- Group related items through proximity, shared containers, alignment, and consistent treatment. Separate unrelated groups with more space.
- Use a predefined spacing scale; do not tune gaps independently until the layout merely looks right.
- Use generous whitespace to reduce cognitive load, while protecting the relationship between label, control, and result.
- Start with a 12-column responsive grid for page-level alignment where it helps; components should remain locally coherent and not depend on a fixed canvas.
- Limit competing alignments. Shared edges and a consistent reading axis improve scanning.
- Keep related actions close to the content they affect and place the primary action where the eye expects it.
- Use depth, borders, surface contrast, and restrained shadows to clarify layers; avoid decorative elevation.
- Design for overflow, long content, localization, zoom, narrow widths, and dynamic data. Avoid fixed-height containers that clip useful content.
- For imagery, use composition intentionally and preserve the subject when cropping responsively.

KPZI check: does the squint test still reveal the intended hierarchy, and does the layout survive content stress without clipping or collapsing?

## 5. Typography

Typography should make content easy to scan, read, and act on.

- Use one primary typeface unless a second face adds a deliberate, tested distinction.
- Keep the weight vocabulary small; regular and bold are a strong default, with additional weights justified by hierarchy or accessibility.
- Define a type scale and named roles instead of one-off sizes.
- Increase body size and line height for long reading. Use at least 1.5 line height for long-form text and reduce line height cautiously as display size grows.
- Keep body measure comfortable, roughly 40–80 characters per line as a starting range.
- Prefer left alignment for most interface and reading text; use other alignment only when the content pattern clearly benefits.
- Tighten tracking only for large display text, never to force ordinary text to fit.
- Avoid very light text and pure black on white; use semantic contrast tokens and test actual rendered combinations.
- Add a scrim, solid surface, or alternate treatment when text sits on imagery.

KPZI check: can users scan headings and labels, then read body content without losing their place or squinting?

## 6. Copywriting

Interface language should reduce uncertainty and explain the next useful action.

- Be concise without removing necessary context.
- Use sentence case, plain language, and consistent vocabulary. Limit jargon, acronyms, and all-caps text.
- Front-load the important information. Use descriptive headings, bullets, and an inverted-pyramid order for longer content.
- Use numerals for numbers when scanning matters.
- Keep parallel controls and messages similar in length and grammatical form where possible.
- Make link text describe its destination or result; do not rely on “click here.”
- Write errors as: what happened, what the user can do, and how to recover. Keep the message near the affected control and preserve context.
- Avoid possessive filler such as “my” in labels unless it adds meaning.
- Omit terminal full stops in compact labels and button text when they do not aid comprehension.

KPZI check: can someone understand the interface by reading only headings, labels, buttons, links, and error messages?

## 7. Buttons and actions

Button hierarchy should express action priority and consequence.

- Define three weights: one primary action, lower-emphasis secondary actions, and low-emphasis tertiary actions.
- Use a single primary action per meaningful context. If two actions are equally important, reconsider the task structure.
- Avoid disabled buttons when possible; explain unmet requirements and keep the action discoverable instead of creating a dead end.
- Use action-oriented labels that describe the result (`Save changes`, `Send invite`) rather than vague labels (`Submit`, `Continue`) when context allows.
- Keep button groups aligned and stable across states; maintain clear spacing between actions.
- Meet usable target dimensions and preserve visible focus, including when an icon-only control is used.
- Balance icon and label weight; icons support recognition but should not replace an accessible name.
- Add friction to destructive actions through confirmation, undo, or an explicit typed/secondary step proportional to the risk.

KPZI check: is the next action obvious, is its priority unambiguous, and can it be safely recovered if destructive?

## 8. Forms

Forms should minimise effort, support momentum, and make recovery easy.

- Prefer a single-column flow for most forms; preserve a consistent downward reading and interaction path.
- Remove fields that are not necessary. Use opt-in collection instead of asking for optional information by default.
- Explicitly communicate required and optional status; do not make users infer it.
- Match field width to the expected input length when that helps set expectations.
- Use conventional field appearance and keep labels visible—never use placeholder text as the only label.
- Keep labels, hints, and fields visually close. Put instructions before the field when they are needed to complete it.
- Prefer radios for a small visible set, autocomplete for long searchable sets, steppers for bounded numeric values, and checkbox/toggle controls for binary choices.
- Phrase binary choices positively and describe the enabled outcome.
- Break long forms into meaningful steps and group related fields under headings, without hiding the overall progress or purpose.
- Keep field borders and controls visibly distinct; non-decorative controls need sufficient contrast.
- Choose validation timing by task: submit-time validation is simplest, blur validation preserves context, and delayed live validation helps with criteria-driven inputs. Avoid premature errors.
- On submit, summarise multiple errors prominently, link to each invalid field, preserve entered values, and do not disable the submit action as the only feedback.

KPZI check: can a user complete the form with keyboard, autofill, screen reader, zoom, and mobile keyboard without losing labels, context, or error location?

## KPZI translation map

| Book idea              | KPZI artifact                                         |
| ---------------------- | ----------------------------------------------------- |
| Logical guidelines     | `practical-ui-foundations/SKILL.md` and this digest   |
| Predefined styles      | `src/tokens/tokens.json`                              |
| Modular components     | Web Component contracts and component specs           |
| Colour rules           | Semantic colour aliases plus contrast tests           |
| Layout rhythm          | Spacing scale, grid guidance, and layout primitives   |
| Typography rules       | Named type roles and content measure guidance         |
| Action hierarchy       | Button variants and action-group guidance             |
| Form patterns          | Form-field contracts, validation states, and patterns |
| Tutorials and examples | Storybook stories and review specimens                |

## Source

Adham Dannaway, _Practical UI, 2nd Edition_, supplied to this workspace as a PDF. The official product context is https://www.practical-ui.com/.
