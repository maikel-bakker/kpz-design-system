import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';

test('the component bundle and React entries import in Node', async () => {
  await import('@kpzi/design-system');

  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  const adapters = Object.keys(pkg.exports).filter((entry) => entry.endsWith('/react'));
  assert.ok(adapters.length > 0);
  for (const entry of adapters) await import(`@kpzi/design-system${entry.slice(1)}`);
});

test('a published React adapter renders its host, primitive attributes and children', async () => {
  const { KpziButton } = await import('@kpzi/design-system/button/react');
  const html = renderToString(
    createElement(
      KpziButton,
      { variant: 'primary', fullWidth: true, loading: false, type: 'submit', form: 'profile' },
      'Save changes',
    ),
  );
  assert.match(html, /^<kpzi-button\b[^>]*>Save changes<\/kpzi-button>$/);
  assert.match(html, / variant="primary"/);
  assert.match(html, / full-width=""/);
  assert.match(html, / form="profile"/);
  assert.doesNotMatch(html, /\sloading=/);
});
