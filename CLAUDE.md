# Karpouzi Design System

@AGENTS.md

## Agent roles in Claude Code

The KPZ roles from `.agents/AGENT_TASKS.md` are available as subagents in `.claude/agents/`. The main session acts as the **coordinator / design-system lead**: it splits work into bounded workstreams, assigns file ownership before parallel work, and hands off to the role subagents.

| Role | Subagent |
|---|---|
| Foundations and tokens steward | `kpz-foundations` |
| Component implementation | `kpz-component` |
| Interaction and unit testing (component objects, core) | `kpz-testing` |
| Documentation and information architecture | `kpz-docs` |
| Accessibility and visual QA | `kpz-a11y-qa` |
| Release and regression | `kpz-release` |

Recommended handoff for a new component:
`coordinator → kpz-foundations → kpz-component + kpz-docs → kpz-testing → kpz-a11y-qa → kpz-release`

`kpz-testing` writes or updates the component object and interaction tests for every component change, and its passing `npm run test-storybook` run is required evidence before accessibility review.

Two subagents must never edit the same component or token source at the same time without an explicit handoff.

As coordinator, read `.agents/skills/karpouzi-design-system/SKILL.md` and `.agents/skills/design-system-governance/SKILL.md`. Produce a concise decision record, work allocation, acceptance criteria and a final integration summary. Do not mark work complete without evidence from Storybook, type checking, interaction tests and accessibility review.

`.agents/AGENT_TASKS.md` and `.agents/skills/` remain the source of truth for the roles. If they change, update the matching file in `.claude/agents/`.
