import assert from 'node:assert/strict';
import { copyFileSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import test from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { checkMath } from '../src/math-policy.mjs';
import { buildArtifacts } from '../probes/spec/index.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const fixtures = JSON.parse(readFileSync(new URL('fixtures/math-cases.json', import.meta.url), 'utf8'));
const probeManifest = JSON.parse(readFileSync(join(root, 'probes', 'cases.json'), 'utf8'));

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

test('generated probe manifest and Markdown files match probes/spec/', () => {
  const { manifest, files } = buildArtifacts();
  assert.deepEqual(probeManifest, manifest, 'Run ./probes/build.mjs to refresh probes/cases.json');

  const generatedDir = join(root, 'probes', 'generated');
  const onDisk = readdirSync(generatedDir).filter((f) => f.endsWith('.md')).sort();
  assert.deepEqual(onDisk, [...files.keys()].sort(), 'Generated probe Markdown file list is out of sync');
  for (const [filename, expected] of files) {
    const actual = readFileSync(join(generatedDir, filename), 'utf8');
    assert.equal(actual, expected, `Run ./probes/build.mjs to refresh probes/generated/${filename}`);
  }
});

test('probe manifest has unique stable ids and checkMath never throws on any probe case', () => {
  const ids = new Set();
  for (const entry of probeManifest.cases) {
    assert.ok(!ids.has(entry.id), `Duplicate probe id: ${entry.id}`);
    ids.add(entry.id);
    assert.doesNotThrow(() => checkMath(entry.source, { render: false }), `fast check threw on ${entry.id}`);
    assert.doesNotThrow(() => checkMath(entry.source, { render: true }), `render check threw on ${entry.id}`);
  }
  assert.ok(probeManifest.cases.length >= 300, `Expected at least 300 probe cases, got ${probeManifest.cases.length}`);
});

for (const entry of probeManifest.cases.filter((c) => c.policy)) {
  test(`probe policy: ${entry.id}`, () => {
    for (const render of [false, true]) {
      const expected = render ? entry.policy.rules : (entry.policy.fastRules ?? entry.policy.rules);
      const issues = checkMath(entry.source, { render });
      assert.deepEqual([...new Set(issues.map((issue) => issue.rule))].sort(), [...expected].sort());
    }
  });
}

for (const fixture of fixtures.checkerOnlyCases) {
  test(`checker-only: ${fixture.name}`, () => {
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
