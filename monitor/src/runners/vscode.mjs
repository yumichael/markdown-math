// Run all probe cases through latest stable VS Code's markdown.api.render via @vscode/test-electron.
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { downloadAndUnzipVSCode, runTests } from '@vscode/test-electron';
import { analyzeCaseHtml } from '../analyze.mjs';

const srcDir = fileURLToPath(new URL('..', import.meta.url));

export async function resolveVSCodeBinary({
  version = 'stable',
  cachePath = process.env.VSCODE_TEST_CACHE || join(tmpdir(), 'markdown-math-vscode-cache'),
} = {}) {
  return downloadAndUnzipVSCode({ version, cachePath });
}

export async function runVSCode(manifest, { manifestPath, commitSha = null, vscodeVersion = 'stable', vscodeExecutablePath } = {}) {
  const tmp = mkdtempSync(join(tmpdir(), 'mmv-'));
  const outPath = join(tmp, 'vscode-render-out.json');
  const t0 = Date.now();

  try {
    const exePath = vscodeExecutablePath ?? (await resolveVSCodeBinary({ version: vscodeVersion }));
    await runTests({
      vscodeExecutablePath: exePath,
      extensionDevelopmentPath: join(srcDir, 'vscode-ext'),
      extensionTestsPath: join(srcDir, 'vscode-ext', 'run.cjs'),
      launchArgs: [
        `--user-data-dir=${join(tmp, 'u')}`,
        `--extensions-dir=${join(tmp, 'e')}`,
        '--disable-extensions',
        '--disable-workspace-trust',
      ],
      extensionTestsEnv: {
        MONITOR_MANIFEST_PATH: manifestPath,
        MONITOR_VSCODE_OUT: outPath,
      },
    });

    const payload = JSON.parse(readFileSync(outPath, 'utf8'));
    const results = {};
    const rawHtml = {};

    for (const c of manifest.cases) {
      const html = payload.rendered[c.id] ?? null;
      rawHtml[c.id] = html;
      results[c.id] = analyzeCaseHtml(c, html, { platform: 'vscode' });
    }

    return {
      platform: 'vscode',
      meta: {
        date: new Date().toISOString().slice(0, 10),
        timestamp: new Date().toISOString(),
        sourceRevision: commitSha,
        durationMs: Date.now() - t0,
        renderDurationMs: payload.renderDurationMs,
        method: 'markdown.api.render via @vscode/test-electron',
        versions: {
          vscode: payload.vscodeVersion,
          katex: payload.bundledKatex,
          mathEnabled: payload.mathEnabled,
          node: process.version,
        },
      },
      results,
      rawHtml,
      infraErrors: [],
    };
  } catch (error) {
    const results = {};
    for (const c of manifest.cases) {
      results[c.id] = {
        status: 'infra-error',
        matchesExpectation: false,
        mathCount: 0,
        reasons: [`VS Code test host failed: ${error.message}`],
      };
    }
    return {
      platform: 'vscode',
      meta: {
        date: new Date().toISOString().slice(0, 10),
        timestamp: new Date().toISOString(),
        sourceRevision: commitSha,
        durationMs: Date.now() - t0,
        method: 'markdown.api.render via @vscode/test-electron',
        versions: {},
      },
      results,
      rawHtml: {},
      infraErrors: [`VS Code runner failed: ${error.message}`],
    };
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}
