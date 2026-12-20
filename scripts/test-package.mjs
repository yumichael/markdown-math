// Exercise the same Git dependency packaging path used by consuming repositories.
// Everything, including the fixture Git repository, is temporary.
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const directory = mkdtempSync(join(tmpdir(), 'markdown-math-package-'));
const source = join(directory, 'source');
const consumer = join(directory, 'consumer');
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';

function run(command, args, cwd, { input, status = 0 } = {}) {
  const result = spawnSync(command, args, { cwd, encoding: 'utf8', input });
  if (result.error || result.status !== status) {
    throw new Error([command, ...args].join(' ') + '\n' + (result.error ?? result.stdout + result.stderr));
  }
  return result.stdout;
}

try {
  mkdirSync(source);
  mkdirSync(consumer);
  for (const path of ['package.json', 'package-lock.json', 'src', 'README.md', 'GUIDE.md', 'LICENSE']) {
    cpSync(join(root, path), join(source, path), { recursive: true });
  }
  run('git', ['init', '-q'], source);
  run('git', ['add', '.'], source);
  run('git', ['-c', 'user.name=Package test', '-c', 'user.email=package-test@example.invalid',
    '-c', 'commit.gpgsign=false', 'commit', '-qm', 'Package fixture'], source);
  const sha = run('git', ['rev-parse', 'HEAD'], source).trim();

  const expected = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).dependencies;
  writeFileSync(join(consumer, 'package.json'), JSON.stringify({
    name: 'consumer', private: true,
    overrides: { '@vscode/markdown-it-katex': { katex: expected.katex } },
  }) + '\n');
  run(npm, ['install', '--save-dev', '--no-audit', '--no-fund', 'git+' + pathToFileURL(source).href + '#' + sha], consumer);
  // The consuming repository's lockfile must also support reproducible installation.
  run(npm, ['ci', '--no-audit', '--no-fund'], consumer);

  const apiTest = [
    "import assert from 'node:assert/strict';",
    "import { createRequire } from 'node:module';",
    "import { checkMath } from 'markdown-math';",
    "const require = createRequire(import.meta.url);",
    "const packageRequire = createRequire(require.resolve('markdown-math'));",
    "const pluginRequire = createRequire(packageRequire.resolve('@vscode/markdown-it-katex'));",
    "const expected = " + JSON.stringify(expected) + ";",
    "assert.equal(packageRequire('katex').version, expected.katex);",
    "assert.equal(pluginRequire('katex').version, expected.katex);",
    "assert.deepEqual(checkMath('Take $x^2$.', {render: true}), []);",
    "assert.equal(checkMath('word-$H$')[0].rule, 'delimiter-adjacency');",
  ].join('\n');
  run(process.execPath, ['--input-type=module', '-e', apiTest], consumer);
  run(npm, ['exec', '--no', '--', 'markdown-math', '--render', '-'], consumer, { input: 'Take $x^2$.' });
  run(npm, ['exec', '--no', '--', 'markdown-math', '-'], consumer, { input: 'word-$H$', status: 1 });
  console.log('Pinned Git dependency, consumer npm ci, API, and CLI passed.');
} finally {
  rmSync(directory, { recursive: true, force: true });
}
