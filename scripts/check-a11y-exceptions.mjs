// Fails when a story or the Storybook config switches off an axe check without a linked issue.
//
// Every story runs axe in `test: 'error'` mode (`.storybook/preview.ts`), so a violation fails the
// test. An exception (an axe rule with `enabled: false` in `parameters.a11y.config.rules`, or axe
// switched off for a story with `a11y: { test: 'off' }` or `a11y: { disable: true }`) hides every
// failure of that rule, real ones included: the iteration 3 tabs switched off
// `aria-required-parent` for "an axe limitation" and so hid a missing `role="tablist"` (#135).
// So each exception needs a comment on the line(s) right above it that links the GitHub issue
// explaining the browser or axe limitation, like an ESLint disable comment:
//
//   rules: [
//     // axe cannot see the owner across the shadow boundary:
//     // https://github.com/maikel-bakker/kpz-design-system/issues/123
//     { id: 'aria-required-parent', enabled: false },
//   ],
//
// Run by `npm run lint` (`npm run lint-a11y`). Rules: .agents/skills/interaction-testing/SKILL.md.
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dirs = ['src', '.storybook'];
const extensions = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs']);

/** An issue link: a GitHub issue URL, or `#123`. */
const issueLink = /https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/issues\/\d+|(^|[\s(])#\d+\b/;

/** What switches an axe check off: [pattern, description]. */
const exceptions = [
  [/\benabled\s*:\s*false\b/, 'disables an axe rule (`enabled: false`)'],
  [/\ba11y\s*:\s*\{[^}]*\btest\s*:\s*['"]off['"]/, "switches axe off (`a11y: { test: 'off' }`)"],
  [/\ba11y\s*:\s*\{[^}]*\bdisable\s*:\s*true\b/, 'disables axe (`a11y: { disable: true }`)'],
];

const files = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === 'node_modules' ? [] : files(full);
    return extensions.has(path.extname(entry.name)) ? [full] : [];
  });

/** Story files in `src/` (where `parameters.a11y` is set), and all of `.storybook/`. */
const isChecked = (file) =>
  file.startsWith(path.join(root, '.storybook')) || /\.stories\.[jt]sx?$/.test(file);

const isComment = (line) => /^\s*(\/\/|\/\*|\*)/.test(line);

/** The comment block directly above line `index` (0-based), joined. */
function commentAbove(lines, index) {
  const block = [];
  for (let i = index - 1; i >= 0 && isComment(lines[i]); i -= 1) block.unshift(lines[i]);
  return block.join('\n');
}

/**
 * The line where the exception's entry starts: for `enabled: false`, the line that opens its
 * `{ id: …, enabled: false }` object (it may span lines); otherwise the line itself.
 */
function entryStart(lines, index) {
  if (!/\benabled\s*:\s*false\b/.test(lines[index])) return index;
  for (let i = index; i >= Math.max(0, index - 5); i -= 1) {
    if (lines[i].includes('{')) return i;
  }
  return index;
}

const problems = [];
for (const dir of dirs) {
  for (const file of files(path.join(root, dir)).filter(isChecked)) {
    const text = readFileSync(file, 'utf8');
    const lines = text.split('\n');
    lines.forEach((line, index) => {
      if (isComment(line)) return;
      for (const [pattern, what] of exceptions) {
        if (!pattern.test(line)) continue;
        const start = entryStart(lines, index);
        if (!issueLink.test(commentAbove(lines, start))) {
          problems.push(`${path.relative(root, file)}:${index + 1}: ${what} without an issue link`);
        }
      }
    });
  }
}

if (problems.length) {
  console.error(problems.join('\n'));
  console.error(
    `\n${problems.length} axe exception(s) without a linked issue. Fix the violation, or put a ` +
      'comment on the line above that says why and links the GitHub issue for the browser or axe ' +
      'limitation (.agents/skills/interaction-testing/SKILL.md, "Accessibility checks").',
  );
  process.exit(1);
}
console.log('No axe exceptions without a linked issue.');
