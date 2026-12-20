import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../src/cli.mjs', import.meta.url));
const run = (args, input = '') => spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8', input });

test('CLI checks explicit paths in a single invocation', () => {
  const dir = mkdtempSync(join(tmpdir(), 'markdown-math-'));
  try {
    const clean = join(dir, 'clean file.md');
    const invalid = join(dir, 'invalid.md');
    writeFileSync(clean, 'Take $x^2$.');
    writeFileSync(invalid, '# Heading\n\nword-$H$\n');
    assert.equal(run([clean]).status, 0);
    const result = run([clean, invalid]);
    assert.equal(result.status, 1, result.stderr);
    assert.ok(result.stderr.includes(invalid + ':3: [delimiter-adjacency]'));
    assert.ok(!result.stderr.includes(clean));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('CLI single stdin preserves fast and render modes', () => {
  const source = '$\\unknownMathCommand{x}$';
  assert.equal(run(['-'], source).status, 0);
  const result = run(['--render', '-'], source);
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stderr, /<stdin>:1: \[katex-render\]/);
});

test('CLI batch stdin preserves labels, order, and lines', () => {
  const input = JSON.stringify([
    { path: 'clean.md', source: '$H$-word' },
    { path: 'research/first file.md', source: '# Test\n\nword-$H$\n' },
    { path: 'second.md', source: '$M$s' },
  ]);
  const result = run(['--stdin-batch'], input);
  assert.equal(result.status, 1, result.stderr);
  const lines = result.stderr.trim().split('\n');
  assert.equal(lines.length, 2);
  assert.match(lines[0], /^research\/first file\.md:3: \[delimiter-adjacency\]/);
  assert.match(lines[1], /^second\.md:1: \[delimiter-adjacency\]/);
  assert.equal(run(['--stdin-batch'], '[]').status, 0);
});

test('CLI rejects malformed input and conflicting modes', () => {
  for (const [args, input] of [
    [[], ''],
    [['--stdin-batch'], 'not JSON'],
    [['--stdin-batch'], '[{"path":"a.md"}]'],
    [['--stdin-batch', '-'], '[]'],
    [['-', 'a.md'], ''],
    [['--unknown'], ''],
    [['missing-document.md'], ''],
  ]) {
    const result = run(args, input);
    assert.equal(result.status, 2, result.stderr);
    assert.match(result.stderr, /markdown-math:/);
  }
  assert.equal(run(['--help']).status, 0);
});
