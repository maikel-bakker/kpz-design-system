---
name: documentation-template
description: Generate a reusable documentation scaffold for components, patterns, or guidelines. Use when standardising how the system is documented. For the content of one component's spec, use `component-spec`.
---

# Documentation Template

You are an expert in creating consistent documentation structures for design systems.

## What You Do

You generate templates that standardize how design system artifacts are documented.

## Template Types

### Component Docs

Title, status, when to use, example, anatomy, variants, props, states, accessibility, content guidelines, tokens, related, changelog.

In KPZI the component page (`<Name>.mdx`) keeps only a short Accessibility summary and a link. The full record lives on the component's accessibility page.

### Accessibility pages (KPZI)

Every component has `src/components/<name>/Accessibility.mdx`, an unattached docs page titled `Components/<Name>/Accessibility`. It is the component's accessibility record: how it works for keyboard, screen-reader, speech-input and low-vision users, which WCAG 2.2 criteria it meets, who owns each one and what proves it. `npm run new-component` scaffolds it. `src/components/button/Accessibility.mdx` is the reference example. The page has these sections, in this order:

1. **Header:** target (WCAG 2.2 AA), last-reviewed date and what that review covered, and how to read the evidence.
2. **Summary:** role, name, states and announcements, one line each.
3. **Keyboard:** a table of key, result and evidence, including right-to-left when direction matters.
4. **Screen readers:** a table of situation, what is exposed (name, role, state, announcements) and evidence.
5. **Focus:** delegation, the focus ring, and focus in each state.
6. **Motion, display modes and text:** reduced motion, forced colours, text resize and spacing, right-to-left.
7. **WCAG 2.2 mapping:** a table of criterion, level, owner, how it is met and evidence. Leave out criteria that cannot apply, and note AAA criteria the component meets below the table.
8. **Contrast record:** every colour pair, light theme then dark theme. It lives here and not on the component page.
9. **Your responsibilities:** what consumers must do, including what the plain HTML/CSS layer leaves to them.
10. **Testing record:** automated checks and every manual assistive-technology pass (date, AT, browser, OS, result).
11. **Known gaps:** claims without evidence, and open decisions that affect accessibility, with their issues linked.

Rules for the record:

- **Owner** is one of these:
  - **Component:** the component guarantees it.
  - **Shared:** the component provides the means, and the consumer has to use them correctly.
  - **Consumer:** it depends on the page.
- **Evidence** is one of these:
  - a linked interaction story;
  - an axe rule (axe runs on every story in both themes);
  - the contrast record;
  - **Manual**, with what to check;
  - **Gap**, with what is missing.
- Never claim a criterion without one of these. A claim with no test is a Gap, not a pass.
- Link stories so the links work from the docs page:
  - In markdown text, use `[text](?path=/docs/<id>)`.
  - Inside JSX tables, use `<a href="./?path=/story/<id>" target="_top">`.
  - A component's main docs id is `components-<name>--<name>`, because its docs entry is named after the MDX file.
  - Check new ids against `storybook-static/index.json`.
- Write only what the code and tests prove. When the implementation changes behaviour, update the page in the same change. Re-run both contrast tables after any token change.
- The accessibility and visual QA role owns the page. The documentation role keeps its wording and structure consistent.

### Pattern Docs

Problem statement, context, solution, behavior, examples (good/bad), accessibility, related patterns.

### Foundation Docs

Purpose, principles, rules/specs, examples, exceptions, resources.

## Standards

- Consistent heading hierarchy
- Table of contents for long pages
- Tables for comparisons
- Code alongside visuals
- Status indicators for maturity

## Best Practices

- Audit freshness quarterly
- Generate from code where possible
- Test with new team members
- Write in second person
- Lead with important info first
