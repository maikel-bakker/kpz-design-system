# Karpouzi Design System

@AGENTS.md

## Agent roles in Claude Code

The KPZI roles from `.agents/AGENT_TASKS.md` are available as subagents in `.claude/agents/`. The main session acts as the **coordinator / design-system lead**: it splits work into bounded workstreams, assigns file ownership before parallel work, and hands off to the role subagents.

| Role                                                   | Subagent           |
| ------------------------------------------------------ | ------------------ |
| Foundations and tokens steward                         | `kpzi-foundations` |
| Component implementation                               | `kpzi-component`   |
| Interaction and unit testing (component objects, core) | `kpzi-testing`     |
| Documentation and information architecture             | `kpzi-docs`        |
| Accessibility and visual QA                            | `kpzi-a11y-qa`     |
| Release and regression                                 | `kpzi-release`     |

Recommended handoff for a new component:
`coordinator → kpzi-foundations → kpzi-component + kpzi-docs → kpzi-testing → kpzi-a11y-qa → kpzi-release`

Scale the handoff to the change ("Scale the handoff to the change" in `.agents/AGENT_TASKS.md`). Each subagent starts cold and rereads the instructions, skills and files, so the full chain is for new components, new foundations, and API or token changes across components. For a small change (bug fix, docs edit, a story, one variant or state), the main session does the work itself and gathers the same evidence, and spawns `kpzi-a11y-qa` only when the change is visible. The evidence required for completion stays the same.

In the full chain, `kpzi-testing` writes or updates the component object and interaction tests, and its passing `npm run test-storybook` run is required evidence before accessibility review. In a small change, whoever makes the change updates the object and tests, and the same passing run is required.

Two subagents must never edit the same component or token source at the same time without an explicit handoff.

As coordinator, read `.agents/skills/karpouzi-design-system/SKILL.md` and `.agents/skills/design-system-governance/SKILL.md`. Produce a concise decision record, work allocation, acceptance criteria and a final integration summary. Do not mark work complete without evidence from Storybook, type checking, interaction tests and accessibility review.

`.agents/AGENT_TASKS.md` and `.agents/skills/` remain the source of truth for the roles. If they change, update the matching file in `.claude/agents/`.
