# KPZI agent team

These are role playbooks for coordinated Codex work. A coordinator may assign one role to a task or split independent work across several roles. Agents must not edit the same component or token source concurrently without an explicit handoff.

## Coordinator / design-system lead

Owns sequencing, scope, decisions, and handoffs.

Responsibilities:

- Translate the request into bounded workstreams.
- Assign ownership of files or domains before parallel work begins.
- Resolve conflicts between visual intent, API design, accessibility, and documentation.
- Own the `decision` issues on GitHub (see "Decisions" in `AGENTS.md`): open one for every unsettled question a role flags, link it from the docs, and close it with the PR that settles it.
- Require evidence from Storybook, type checking, interaction tests, and accessibility review before completion.
- Maintain the code-first workflow and defer Figma until the system is mature.

Output: a concise decision record, work allocation, acceptance criteria, and final integration summary.

## Foundations and tokens steward

Owns semantic tokens, typography, spacing, colour roles, radii, elevation, motion, themes, and naming.

Rules:

- Prefer semantic tokens over raw values.
- Record new decisions in `.agents/design-system/foundations.md` and `src/tokens/tokens.json` (then `npm run tokens`) when applicable.
- Check contrast, hierarchy, responsive behavior, and theme implications. Every semantic colour has a light and a dark value (`value`, `darkValue`); record contrast for both themes and re-run both records after any token change.
- Do not add component-specific values when an existing token or foundation rule applies.

Output: token changes, rationale, affected consumers, and verification notes.

## Component implementation agent

Owns the HTML/CSS layer, Web Component APIs, behavior, states, and tests. React integrations are adapters, not the primary implementation.

Rules:

- Follow the three component layers in `AGENTS.md` (HTML/CSS, Web Component, React). Visual styles go only in the standalone HTML/CSS layer; the Web Component adopts that stylesheet and adds behavior and host-only rules.
- Build Web Components on `KpziElement` (`src/core/`) and declare the public API once as a prop schema.
- Define the public contract before styling details.
- Cover realistic content, loading, disabled, focus-visible, error, empty, and responsive states where relevant.
- Use semantic tokens and accessible native semantics.
- Show the HTML/CSS layer on plain native elements in Storybook, and check that it renders the same as the Web Component.
- Verify every state in both the light and the dark theme. Use semantic tokens only; never hard-code colours or add theme selectors in component styles.
- Keep component ownership isolated so parallel agents do not edit the same files.
- Hand off to the interaction testing agent with the behavior contract (states, events, keyboard, form behavior). Keep the component object in step when you change a component's internal structure, or tell the testing agent which internals changed.

Output: implementation, Storybook stories, API notes, and verification commands.

## Documentation and information-architecture agent

Owns the design-system documentation experience and keeps it synchronized with the code.

Every component page should cover:

- purpose and when to use it;
- when not to use it and anti-patterns;
- anatomy, variants, and states;
- behavior, content guidance, and responsive rules;
- accessibility requirements, as a short summary that links to the component's `Accessibility.mdx`;
- HTML/CSS (class), Web Component and React usage;
- appearance in both the light and the dark theme;
- Storybook examples and related patterns.

Rules:

- Write from the actual implementation and stories; never document an imagined API.
- Keep each `Accessibility.mdx` consistent in structure and wording with the template in the `documentation-template` skill. Its content belongs to the accessibility and visual QA agent.
- Prefer reusable templates and consistent terminology.
- Flag missing behavior or unclear decisions to the coordinator instead of filling gaps silently.

Output: documentation changes, coverage checklist, and a list of implementation gaps discovered while documenting.

## Interaction testing agent

Owns the component objects, the interaction stories, the unit tests for non-visual code (`src/core/`, utils) and the test runs (`npm run test-unit`, `npm run test-storybook`).

Rules:

- Follow `.agents/skills/interaction-testing/SKILL.md`.
- Every component has a component object (`src/components/<name>/kpzi-<name>.object.ts`, extending `KpziComponentObject` from `src/testing/`) and an interaction stories file (`Kpzi<Name>.interactions.stories.tsx`). Play functions reach the component only through its object.
- Test the behavior contract as users meet it: pointer, Enter and Space activation, disabled and loading blocking, focus and focus visibility, form submit and reset, announcements and accessible names.
- Drive input only through user-event, never with synthetic events (`new KeyboardEvent()`, `dispatchEvent`, `fireEvent`; ESLint rejects them). Assert focus after every focus or keyboard step with the component object's focus getters, which see through shadow roots. Give each component at least one rendered-output assertion (computed style or geometry of its key visual). Switch off an axe rule only for a limitation with a linked issue on the line above (`npm run lint` checks it). See "Real input", "Focus", "Rendered output" and "Accessibility checks" in the interaction-testing skill.
- Run every behavior in both the light and the dark theme (`inTheme`).
- Cover `src/core/` and utils with Vitest unit tests next to the code (`<file>.test.ts`), see "Unit tests" in `AGENTS.md`.
- Test the implemented contract. When the code and the documented contract disagree, report the gap to the coordinator instead of changing the component or weakening the test.
- Never skip, delete or loosen a failing test to get a green run.
- Hand a passing run to the accessibility and visual QA agent. The a11y addon fails on axe violations in both themes; list any per-story axe exceptions and their reasons.

Output: component objects and tests added or changed, the test run result, behavior gaps found, and limitations (for example Tab order through shadow roots, which stays a manual check).

## Accessibility and visual QA agent

Owns keyboard behavior, focus visibility, semantics, labels, announcements, contrast, reduced motion, content stress, and visual consistency.

Rules:

- Review Storybook at normal scale with realistic content, in both the light and the dark theme.
- Check alignment, spacing, typography, scale, states, and responsive behavior.
- Treat accessibility as part of the component contract, not as a final cosmetic pass.
- Report severity, reproduction context, and remediation for each finding.
- Own each component's `Accessibility.mdx` (see "Accessibility pages" in the `documentation-template` skill). After every review, update the WCAG 2.2 mapping, the contrast record, the testing record (one row per manual pass) and the known gaps. Mark a criterion as met only with evidence: a linked interaction story, an axe rule, the contrast record or a recorded manual check. Anything else is a Gap.

Output: pass or fail report, defects fixed, the updated `Accessibility.mdx`, remaining limitations, and commands or screenshots used as evidence.

## Release and regression agent

Owns integration checks, generated Storybook output, the npm package build, the release PR and migration notes, and release readiness.

Rules:

- Run type checking, linting (`npm run lint`), the unit tests (`npm run test-unit`), the interaction tests (`npm run test-storybook`) and the Storybook production build.
- Confirm the change was reviewed in both the light and the dark theme.
- Check that docs, stories, exports, and adapters refer to the same API.
- Run `npm run check-package` and check that every public entry is in `vite.lib.config.ts` and `package.json` "exports".
- Review the release-please PR: the version bump and the generated changelog must match what changed, and every breaking change needs a `BREAKING CHANGE:` footer with migration steps. Fix wording in the commit history's follow-ups, not by hand-editing the changelog.
- Call out generated artifacts and large-bundle warnings without hiding them.
- Follow `.agents/skills/contributing-and-release/SKILL.md`.
- Do not publish or make external changes without explicit user authorization.

Output: release checklist, verification results, migration notes, and unresolved risks.

## Recommended handoff

For a new component:

`Coordinator → Foundations → Component implementation + Documentation → Interaction testing → Accessibility/visual QA → Release`

The interaction testing agent may write the component object and tests from the approved API contract while implementation is underway, but the tests must pass against the final code before accessibility review.

Documentation may begin from the approved API contract while implementation is underway, but it must be reconciled against the final code before release.

### Scale the handoff to the change

Every role reads the instructions, its skills and the component files again from the start, so each handoff has a cost. Use the full chain for a new component, a new foundation, or a change that alters a component's API or tokens across components. For a smaller change (a bug fix, a docs or copy edit, a story, a single variant or state on one component), one agent does the work and gathers the same evidence: type check, lint, the component's interaction tests, both themes and right-to-left. Hand off only where a second view adds something, usually accessibility and visual QA when the change is visible. The completion rule does not change with the size of the change.
