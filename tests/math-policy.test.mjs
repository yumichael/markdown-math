import assert from 'node:assert/strict';
import { copyFileSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import test from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { checkMath } from '../src/math-policy.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const fixtures = JSON.parse(readFileSync(new URL('fixtures/math-cases.json', import.meta.url), 'utf8'));

test('renderer upgrades require updating the compatibility record', () => {
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  for (const [name, version] of Object.entries(fixtures.localReference)) {
    assert.equal(pkg.dependencies[name], version, `Retest compatibility after changing ${name}`);
  }
});

test('plain documents need no parser installation', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'markdown-math-plain-'));
  try {
    const isolated = join(dir, 'math-policy.mjs');
    copyFileSync(join(root, 'src', 'math-policy.mjs'), isolated);
    const { checkMath: checkWithoutDeps } = await import(pathToFileURL(isolated).href);
    assert.deepEqual(checkWithoutDeps('# Plain\n\nText.\n'), []);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

for (const fixture of fixtures.cases) {
  test(fixture.name, () => {
    for (const render of [false, true]) {
      const expected = render ? fixture.rules : (fixture.fastRules ?? fixture.rules);
      const issues = checkMath(fixture.source, { render });
      assert.deepEqual([...new Set(issues.map((issue) => issue.rule))].sort(), [...expected].sort());
    }
  });
}

test('reports original source lines, including table cells', () => {
  const issues = checkMath('# Heading\n\n| A |\n| --- |\n| $a\\|b$ |\n\nword-$H$\n');
  assert.equal(issues.find((issue) => issue.rule === 'MATH010').line, 5);
  assert.equal(issues.find((issue) => issue.rule === 'MATH002').line, 7);
});

test('the plugin and the checker resolve the same pinned KaTeX', () => {
  const require = createRequire(import.meta.url);
  const pluginRequire = createRequire(require.resolve('@vscode/markdown-it-katex'));
  assert.equal(require('katex').version, fixtures.localReference.katex);
  assert.equal(pluginRequire('katex').version, fixtures.localReference.katex);
});

test('spaced hyphen prefixes produce the intended inline math in local HTML', () => {
  const require = createRequire(import.meta.url);
  const MarkdownIt = require('markdown-it');
  const plugin = require('@vscode/markdown-it-katex').default;
  const parser = new MarkdownIt({ html: true }).use(plugin);
  for (const source of ['pre- $k$.', 'pre- $k$-post.']) {
    const tokens = parser.parse(source, {}).flatMap((token) => token.children ?? []);
    const math = tokens.filter((token) => token.type === 'math_inline');
    assert.equal(math.length, 1);
    assert.equal(math[0].content, 'k');
    const html = parser.render(source);
    assert.match(html, /pre- <span class="katex">/);
    assert.match(html, /<annotation[^>]*>k<\/annotation>/);
  }
});
