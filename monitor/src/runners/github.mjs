// Render GitHub's public Markdown blob pages using Playwright and analyze hydrated native MathML.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { analyzeCaseHtml, resolveFootnoteHtml, sliceRenderedDocument, verifyFileCanaries } from '../analyze.mjs';

async function loadAndHydratePage(page, url) {
  let lastError;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 35000 });
      const status = response?.status() ?? 0;
      if (status !== 200) {
        throw new Error(`HTTP ${status} for ${url}`);
      }
      await page.waitForSelector('article.markdown-body', { timeout: 25000 });

      await page.evaluate(async () => {
        const step = Math.max(500, Math.floor(window.innerHeight * 0.8));
        for (let y = 0; y <= document.body.scrollHeight; y += step) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 40));
        }
        window.scrollTo(0, 0);
      });

      await page.waitForFunction(() => {
        const renderers = [...document.querySelectorAll('article.markdown-body math-renderer')];
        if (renderers.length === 0) return true;
        return renderers.every((el) => Boolean(el.querySelector('math') || el.querySelector('.flash-error')));
      }, { timeout: 25000 });

      const bodyHtml = await page.evaluate(() => {
        const body = document.querySelector('article.markdown-body');
        return body ? body.innerHTML : null;
      });
      if (!bodyHtml) throw new Error('article.markdown-body was empty');
      return { bodyHtml, status };
    } catch (error) {
      lastError = error;
      if (attempt < 2) {
        await new Promise((r) => setTimeout(r, 2000 * attempt));
      }
    }
  }
  throw lastError;
}

export async function runGitHub(manifest, {
  repo = 'yumichael/markdown-math',
  ref = 'main',
  diagnosticsDir = null,
  onlyFiles = null,
} = {}) {
  const t0 = Date.now();
  const casesByFile = new Map();
  for (const c of manifest.cases) {
    if (onlyFiles && !onlyFiles.includes(c.file)) continue;
    if (!casesByFile.has(c.file)) casesByFile.set(c.file, []);
    casesByFile.get(c.file).push(c);
  }

  const results = {};
  const rawHtml = {};
  const infraErrors = [];
  const fileUrls = {};
  const screenshots = {};
  const mathRendererAssets = new Set();

  let browser = null;
  let browserVersion = null;

  try {
    browser = await chromium.launch({ headless: true });
    browserVersion = browser.version();
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await context.newPage();

    page.on('response', (res) => {
      const u = res.url();
      if (u.includes('math-renderer') && u.endsWith('.js')) {
        mathRendererAssets.add(u);
      }
    });

    for (const [file, fileCases] of casesByFile) {
      const fileKey = file.replace(/\.md$/, '');
      const isIsolated = fileCases.some((c) => Boolean(c.isolatedFile));
      const url = `https://github.com/${repo}/blob/${ref}/probes/generated/${file}`;
      fileUrls[file] = url;

      try {
        const { bodyHtml } = await loadAndHydratePage(page, url);
        const { sections, canaries, footnotesById } = sliceRenderedDocument(bodyHtml);
        const canaryFailures = verifyFileCanaries(canaries, fileKey, 'github', {
          requireBottomCanary: !isIsolated,
        });

        if (canaryFailures.length > 0) {
          const msg = `${file}: canary failure — ${canaryFailures.join('; ')}`;
          infraErrors.push(msg);
          if (diagnosticsDir) {
            mkdirSync(diagnosticsDir, { recursive: true });
            const shot = join(diagnosticsDir, `github-infra-${fileKey}.png`);
            await page.screenshot({ path: shot, fullPage: true }).catch(() => {});
            screenshots[file] = shot;
            writeFileSync(join(diagnosticsDir, `github-infra-${fileKey}.html`), bodyHtml, 'utf8');
          }
          for (const c of fileCases) {
            results[c.id] = {
              status: 'infra-error',
              matchesExpectation: false,
              mathCount: 0,
              reasons: [msg],
            };
          }
          continue;
        }

        for (const c of fileCases) {
          let html = sections.get(c.id) ?? null;
          if (html != null && c.expect?.footnoteId) {
            const fnHtml = resolveFootnoteHtml(html, c.expect.footnoteId, footnotesById);
            if (!fnHtml) {
              const msg = `footnote definition for ${c.expect.footnoteId} not found in rendered document`;
              infraErrors.push(`${c.id}: ${msg}`);
              rawHtml[c.id] = html;
              results[c.id] = {
                status: 'infra-error',
                matchesExpectation: false,
                mathCount: 0,
                reasons: [msg],
              };
              continue;
            }
            html = `${html}\n<section class="footnotes"><ol>${fnHtml}</ol></section>`;
          }
          rawHtml[c.id] = html;
          results[c.id] = analyzeCaseHtml(c, html, { platform: 'github' });
        }
      } catch (error) {
        const msg = `${file}: ${error.message}`;
        infraErrors.push(msg);
        if (diagnosticsDir) {
          mkdirSync(diagnosticsDir, { recursive: true });
          const shot = join(diagnosticsDir, `github-error-${fileKey}.png`);
          await page.screenshot({ path: shot, fullPage: false }).catch(() => {});
          screenshots[file] = shot;
        }
        for (const c of fileCases) {
          results[c.id] = {
            status: 'infra-error',
            matchesExpectation: false,
            mathCount: 0,
            reasons: [msg],
          };
        }
      }
    }
  } catch (error) {
    const msg = `GitHub Playwright initialization failed: ${error.message}`;
    infraErrors.push(msg);
    for (const fileCases of casesByFile.values()) {
      for (const c of fileCases) {
        if (!results[c.id]) {
          results[c.id] = {
            status: 'infra-error',
            matchesExpectation: false,
            mathCount: 0,
            reasons: [msg],
          };
        }
      }
    }
  } finally {
    if (browser) await browser.close().catch(() => {});
  }

  return {
    platform: 'github',
    meta: {
      date: new Date().toISOString().slice(0, 10),
      timestamp: new Date().toISOString(),
      repo,
      sourceRevision: ref,
      durationMs: Date.now() - t0,
      method: 'Playwright Chromium against public GitHub blob pages',
      versions: {
        chromium: browserVersion,
        mathRendererAssets: [...mathRendererAssets].sort(),
        node: process.version,
      },
      fileUrls,
      screenshots,
    },
    results,
    rawHtml,
    infraErrors,
  };
}
