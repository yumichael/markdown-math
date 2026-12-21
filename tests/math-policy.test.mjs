import assert from 'node:assert/strict';
import { copyFileSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import test from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { checkMath, RULES } from '../src/math-policy.mjs';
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

test('probe manifest has unique stable ids and checkMath emits only documented RULES', () => {
  const ids = new Set();
  for (const entry of probeManifest.cases) {
    assert.ok(!ids.has(entry.id), `Duplicate probe id: ${entry.id}`);
    ids.add(entry.id);
    for (const render of [false, true]) {
      const issues = checkMath(entry.source, { render });
      for (const issue of issues) {
        assert.ok(Object.hasOwn(RULES, issue.rule), `Unknown rule ${issue.rule} on ${entry.id}`);
      }
    }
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
  assert.equal(issues.find((issue) => issue.rule === 'table-pipe').line, 5);
  assert.equal(issues.find((issue) => issue.rule === 'delimiter-adjacency').line, 7);
});

test('covers expanded compatibility rules cleanly without false positives on safe forms', () => {
  // Safe forms
  assert.deepEqual(checkMath('Set $\\lbrace 1, 2 \\rbrace$.', { render: true }), []);
  assert.deepEqual(checkMath('**$x^2 + \\tau$** and ~~$y^2$~~.'), []);
  assert.deepEqual(checkMath('See [docs](https://example.com/$a$/$b$) for $x^2$.'), []);
  assert.deepEqual(checkMath('$$\n\\begin{aligned}\na + b &= c \\\\\nd + e &= f\n\\end{aligned}\n$$\n', { render: true }), []);
  assert.deepEqual(checkMath('$$\n\\begin{align*}\na &= b \\\\\nc &= d\n\\end{align*}\n$$\n', { render: true }), []);
  assert.deepEqual(checkMath('Costs \\$5 to \\$10.'), []);
  assert.deepEqual(checkMath('Literal <code>$x^2$</code> tag.'), []);
  assert.deepEqual(checkMath('See [docs](https://example.com/(section)/$a$).'), []);
  assert.deepEqual(checkMath('See [docs](https://example.com/$a$ "title (").'), []);
  assert.deepEqual(checkMath('Visit <https://example.com/$a$>.'), []);
  assert.deepEqual(checkMath('```markdown\n[^f]:\n    $$\n    x^2\n    $$\n```\n'), []);
  assert.deepEqual(checkMath('<!-- <details> -->\n\n$$\nx^2\n$$\n'), []);
  assert.deepEqual(checkMath('<span>Costs $5 to $10.</span>'), []);
  assert.deepEqual(checkMath('Compare $a * b$ and $c * d$.'), []);
  assert.deepEqual(checkMath('> Formula:\n>\n> $$\n> x^2 + \\tau\n> $$\n'), []);
  assert.deepEqual(checkMath('> [!WARNING]\n>\n> $$\n> x^2 + \\tau\n> $$\n'), []);

  // Newly caught compatibility failures
  const ruleSet = (src) => [...new Set(checkMath(src, { render: false }).map((i) => i.rule))].sort();
  assert.deepEqual(ruleSet('> Formula:\n> $$\n> x^2\n> $$'), ['display-boundaries']);
  assert.deepEqual(ruleSet('> $$x^2$$'), ['display-style']);
  assert.deepEqual(ruleSet('Pair: $x$$y$.'), ['delimiters']);
  assert.deepEqual(ruleSet("word'$H$."), ['delimiter-adjacency']);
  assert.deepEqual(ruleSet('[word](https://example.com)$x$'), ['delimiter-adjacency']);
  assert.deepEqual(ruleSet('Take $H$ and $H$1post.'), ['delimiter-adjacency']);
  assert.deepEqual(ruleSet('Take $H$1post and $H$.'), ['delimiter-adjacency']);
  assert.deepEqual(ruleSet('See [formula $x^2$](https://example.com).'), ['unsupported-context']);
  assert.deepEqual(ruleSet('Note[^f].\n\n[^f]: Math $x^2$.'), ['unsupported-context']);
  assert.deepEqual(ruleSet('Note[^1].\n\n[^1]: $x^2$'), ['unsupported-context']);
  assert.deepEqual(ruleSet('Note[^f].\n\n[^f]:\n    $$\n    x^2\n    $$'), ['unsupported-context']);
  assert.deepEqual(ruleSet('Text <span>formula $x^2$</span> end.'), ['unsupported-context']);
  assert.deepEqual(ruleSet('<table><tr><td>$2^n$</td></tr></table>'), ['unsupported-context']);
  assert.deepEqual(ruleSet('<div>\n$$\nx^2\n$$\n</div>'), ['unsupported-context']);
  assert.deepEqual(ruleSet('$$\na + b\n=\nc + d\n$$'), ['display-boundaries']);
  assert.deepEqual(ruleSet('Before $$x^2 after.'), ['delimiters']);
  assert.deepEqual(ruleSet('$$\nx^2 + \\tau'), ['delimiters']);
  assert.deepEqual(ruleSet('Set $\\{1, 2\\}$.'), ['markdown-collision']);
  assert.deepEqual(ruleSet('Rate $50\\% + 25\\%$.'), ['markdown-collision']);
  assert.deepEqual(ruleSet('Product $a*b*c$.'), ['markdown-collision']);
  assert.deepEqual(ruleSet('Stars $a^*$ and $b^*$.'), ['markdown-collision']);
  assert.deepEqual(ruleSet('Tie $a~b~c$.'), ['markdown-collision']);
  assert.deepEqual(ruleSet('$x + `y`$'), ['markdown-collision']);
  assert.deepEqual(ruleSet('$`x^2`$'), ['inline-style']);
  assert.deepEqual(ruleSet('$\\bm{\\tau}$'), ['unsupported-command']);
  assert.deepEqual(ruleSet('$\\phantom{b}$'), ['unsupported-command']);
  assert.deepEqual(ruleSet('$\\newcommand{\\foo}{x}\\foo$'), ['unsupported-command']);
  assert.deepEqual(ruleSet('$\\href{https://example.com}{x}$'), ['markdown-collision', 'unsupported-command']);
  assert.deepEqual(ruleSet('Literal \\$x^2\\$ in prose.'), ['delimiters']);
  assert.deepEqual(ruleSet('Literal \\$2^n\\$ in prose.'), ['delimiters']);
  assert.deepEqual(ruleSet('\\$\\$2^n\\$\\$'), ['delimiters']);

  // Multiline inline tokens, reference links, and escaped delimiters preserve accurate line numbers
  const multilineIssues = checkMath('Run `npm\ntest` then word-$H$.');
  assert.deepEqual(multilineIssues.map((i) => ({ line: i.line, rule: i.rule })), [{ line: 2, rule: 'delimiter-adjacency' }]);
  const refLinkIssues = checkMath('[doc][r]\nword-$x$\n[other](https://example.com)\n\n[r]: https://example.com');
  assert.deepEqual(refLinkIssues.map((i) => ({ line: i.line, rule: i.rule })), [{ line: 2, rule: 'delimiter-adjacency' }]);
  const escapedLineIssues = checkMath('Intro\nLiteral \\$x^2\\$ in prose.');
  assert.deepEqual(escapedLineIssues.map((i) => ({ line: i.line, rule: i.rule })), [{ line: 2, rule: 'delimiters' }]);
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
