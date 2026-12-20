// Run all probe cases through the repository's pinned local markdown-it + @vscode/markdown-it-katex + katex.
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { analyzeCaseHtml } from '../analyze.mjs';

export async function runLocalReference(manifest, { repoRoot, commitSha = null } = {}) {
  const rootRequire = createRequire(join(repoRoot, 'package.json'));
  const rootPkg = rootRequire('./package.json');
  const MarkdownIt = rootRequire('markdown-it');
  const plugin = rootRequire('@vscode/markdown-it-katex').default;
  const katex = rootRequire('katex');

  const parser = new MarkdownIt({ html: true }).use(plugin);

  const results = {};
  const rawHtml = {};
  const t0 = Date.now();

  for (const c of manifest.cases) {
    const html = parser.render(c.source);
    rawHtml[c.id] = html;
    results[c.id] = analyzeCaseHtml(c, html, { platform: 'local-reference' });
  }

  return {
    platform: 'local-reference',
    meta: {
      date: new Date().toISOString().slice(0, 10),
      timestamp: new Date().toISOString(),
      sourceRevision: commitSha,
      durationMs: Date.now() - t0,
      versions: {
        'markdown-it': rootPkg.dependencies['markdown-it'],
        '@vscode/markdown-it-katex': rootPkg.dependencies['@vscode/markdown-it-katex'],
        katex: katex.version,
        node: process.version,
      },
    },
    results,
    rawHtml,
    infraErrors: [],
  };
}
