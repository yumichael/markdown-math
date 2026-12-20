// Live VS Code Markdown Preview Webview smoke test for a small curated set of representative cases.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { _electron as electron } from 'playwright';
import { analyzeCaseHtml, sliceRenderedDocument, verifyFileCanaries } from '../analyze.mjs';
import { resolveVSCodeBinary } from './vscode.mjs';

const srcDir = fileURLToPath(new URL('..', import.meta.url));

const SMOKE_IDS = [
  'delim.inline.basic',
  'delim.display.block-basic',
  'ctx.bold.star',
  'ctx.table.header-and-cells',
  'env.pmatrix.2x2-single',
  'cmd.op.operatorname',
  'fp.code.inline-single-tick',
];

const ERROR_SMOKE_CASE = {
  id: 'webview.smoke.katex-error',
  suite: 'webview-smoke',
  title: 'Live webview KaTeX error indicator',
  source: 'Error: $\\unknownMathCommand{x}$.',
  expect: { mathCount: 1, display: ['inline'] },
};

function buildSmokeMarkdown(cases) {
  const lines = [
    '# VS Code Preview Webview Smoke Test',
    '',
    'PROBE_CANARY_START webview.top.pos',
    '',
    'Canary positive: $x^2+\\tau$.',
    '',
    'PROBE_CANARY_END webview.top.pos',
    '',
    'PROBE_CANARY_START webview.top.neg',
    '',
    'Canary negative: `$x^2+\\tau$`.',
    '',
    'PROBE_CANARY_END webview.top.neg',
    '',
  ];
  for (const c of cases) {
    lines.push(`PROBE_BEGIN ${c.id}`, '', c.source, '', `PROBE_END ${c.id}`, '');
  }
  lines.push(
    'PROBE_CANARY_START webview.bottom.pos',
    '',
    'Canary positive bottom: $x^2+\\tau$.',
    '',
    'PROBE_CANARY_END webview.bottom.pos',
    '',
  );
  return lines.join('\n');
}

export async function runVSCodeWebviewSmoke(manifest, {
  commitSha = null,
  vscodeVersion = 'stable',
  vscodeExecutablePath,
  diagnosticsDir = null,
} = {}) {
  const byId = new Map(manifest.cases.map((c) => [c.id, c]));
  const smokeCases = [...SMOKE_IDS.map((id) => byId.get(id)).filter(Boolean), ERROR_SMOKE_CASE];
  const tmp = mkdtempSync(join(tmpdir(), 'mmw-'));
  const mdFile = join(tmp, 'smoke.md');
  writeFileSync(mdFile, buildSmokeMarkdown(smokeCases), 'utf8');

  const t0 = Date.now();
  let app;

  try {
    const exePath = vscodeExecutablePath ?? (await resolveVSCodeBinary({ version: vscodeVersion }));
    app = await electron.launch({
      executablePath: exePath,
      env: { ...process.env, MONITOR_PREVIEW_FILE: mdFile },
      args: [
        `--user-data-dir=${join(tmp, 'u')}`,
        `--extensions-dir=${join(tmp, 'e')}`,
        `--extensionDevelopmentPath=${join(srcDir, 'vscode-preview-ext')}`,
        '--disable-extensions',
        '--disable-workspace-trust',
        '--skip-welcome',
        '--skip-release-notes',
        '--disable-updates',
        '--no-sandbox',
        tmp,
      ],
    });

    const win = await app.firstWindow();
    await win.waitForLoadState('domcontentloaded');
    await win.waitForSelector('.monaco-workbench', { timeout: 25000 });

    let webviewSnapshot = null;
    const deadline = Date.now() + 25000;
    while (Date.now() < deadline && !webviewSnapshot) {
      for (const frame of win.frames()) {
        try {
          const found = await frame.evaluate(() => {
            const h1 = document.querySelector('h1');
            if (!h1 || !h1.textContent?.includes('VS Code Preview Webview Smoke Test')) return null;
            const katexEls = [...document.querySelectorAll('.katex')];
            if (katexEls.length === 0) return null;
            const sheets = [...document.styleSheets].map((s) => s.href).filter(Boolean);
            const katexStyleLoaded = sheets.some((h) => h.includes('katex'));
            const boxes = katexEls.map((el) => {
              const r = el.getBoundingClientRect();
              return { width: Math.round(r.width), height: Math.round(r.height) };
            });
            return {
              bodyHtml: (h1.parentElement || document.body).innerHTML,
              katexStyleLoaded,
              allBoxesNonZero: boxes.every((b) => b.width > 0 && b.height > 0),
              measuredBoxCount: boxes.length,
            };
          });
          if (found) {
            webviewSnapshot = found;
            break;
          }
        } catch {}
      }
      if (!webviewSnapshot) await win.waitForTimeout(250);
    }

    if (!webviewSnapshot) {
      throw new Error('Timed out waiting for VS Code Markdown Preview Webview frame');
    }

    const { sections, canaries } = sliceRenderedDocument(webviewSnapshot.bodyHtml);
    const canaryFailures = verifyFileCanaries(canaries, 'webview', 'vscode-webview', {
      requireBottomCanary: true,
    });
    const infraErrors = [...canaryFailures];
    if (!webviewSnapshot.katexStyleLoaded) infraErrors.push('KaTeX preview stylesheet did not load');
    if (!webviewSnapshot.allBoxesNonZero) infraErrors.push('Rendered .katex elements had zero bounding box');

    const results = {};
    const rawHtml = {};
    if (infraErrors.length > 0) {
      for (const c of smokeCases) {
        results[c.id] = {
          status: 'infra-error',
          matchesExpectation: false,
          mathCount: 0,
          reasons: [...infraErrors],
        };
      }
    } else {
      for (const c of smokeCases) {
        const html = sections.get(c.id) ?? null;
        rawHtml[c.id] = html;
        const res = analyzeCaseHtml(c, html, { platform: 'vscode-webview' });
        if (c.id === ERROR_SMOKE_CASE.id) {
          if (res.status === 'render-error') {
            res.matchesExpectation = true;
            delete res.reasons;
          } else {
            res.matchesExpectation = false;
            res.reasons = [`expected render-error for invalid LaTeX smoke test, got ${res.status}`];
          }
        }
        results[c.id] = res;
      }
    }

    const anyFailed = infraErrors.length > 0 || Object.values(results).some((r) => !r.matchesExpectation);
    let screenshotPath = null;
    if (diagnosticsDir && anyFailed) {
      mkdirSync(diagnosticsDir, { recursive: true });
      screenshotPath = join(diagnosticsDir, 'vscode-webview-smoke.png');
      await win.screenshot({ path: screenshotPath }).catch(() => { screenshotPath = null; });
    }

    return {
      platform: 'vscode-webview',
      meta: {
        date: new Date().toISOString().slice(0, 10),
        timestamp: new Date().toISOString(),
        sourceRevision: commitSha,
        durationMs: Date.now() - t0,
        method: 'live Markdown Preview Webview via Playwright Electron',
        katexStyleLoaded: webviewSnapshot.katexStyleLoaded,
        allBoxesNonZero: webviewSnapshot.allBoxesNonZero,
        measuredBoxCount: webviewSnapshot.measuredBoxCount,
        screenshotPath,
      },
      results,
      rawHtml,
      infraErrors,
    };
  } catch (error) {
    const results = {};
    for (const c of smokeCases) {
      results[c.id] = {
        status: 'infra-error',
        matchesExpectation: false,
        mathCount: 0,
        reasons: [`VS Code preview webview smoke failed: ${error.message}`],
      };
    }
    return {
      platform: 'vscode-webview',
      meta: {
        date: new Date().toISOString().slice(0, 10),
        timestamp: new Date().toISOString(),
        sourceRevision: commitSha,
        durationMs: Date.now() - t0,
        method: 'live Markdown Preview Webview via Playwright Electron',
      },
      results,
      rawHtml: {},
      infraErrors: [`VS Code preview webview smoke failed: ${error.message}`],
    };
  } finally {
    if (app) await app.close().catch(() => {});
    rmSync(tmp, { recursive: true, force: true });
  }
}
