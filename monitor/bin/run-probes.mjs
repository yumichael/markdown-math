#!/usr/bin/env node
// Run compatibility probes across GitHub, latest stable VS Code, VS Code Preview Webview, and pinned local-reference.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { computeFingerprint, diffRunAgainstBaseline, formatDiffMarkdown, toBaseline } from '../src/diff.mjs';
import { runGitHub } from '../src/runners/github.mjs';
import { runLocalReference } from '../src/runners/local-reference.mjs';
import { resolveVSCodeBinary, runVSCode } from '../src/runners/vscode.mjs';
import { runVSCodeWebviewSmoke } from '../src/runners/vscode-webview.mjs';

const monitorRoot = fileURLToPath(new URL('..', import.meta.url));
const repoRoot = resolve(monitorRoot, '..');
const manifestPath = join(repoRoot, 'probes', 'cases.json');
const baselinesDir = join(repoRoot, 'probes', 'baselines');

const usage = `Usage: run-probes.mjs [options]

Options:
  --platform <list>     Comma-separated: all, github, vscode, vscode-webview, local-reference (default: all)
  --repo <owner/name>   GitHub repository for blob URLs (default: yumichael/markdown-math)
  --ref <ref>           GitHub commit SHA or branch for blob URLs (default: current HEAD or main)
  --out-dir <dir>       Directory for reports and diagnostic HTML/screenshots (default: monitor/out)
  --update-baselines    Write new observations to probes/baselines/<platform>.json (skipped if infra errors occur)
  --fail-on-infra       Exit with status 1 if any platform reports infrastructure errors
  -h, --help            Show help
`;

function detectGitSha() {
  try {
    return execFileSync('git', ['rev-parse', 'HEAD'], { cwd: repoRoot, encoding: 'utf8' }).trim();
  } catch {
    return null;
  }
}

async function main() {
  const { values } = parseArgs({
    options: {
      platform: { type: 'string', default: 'all' },
      repo: { type: 'string', default: 'yumichael/markdown-math' },
      ref: { type: 'string' },
      'out-dir': { type: 'string', default: join(monitorRoot, 'out') },
      'update-baselines': { type: 'boolean', default: false },
      'fail-on-infra': { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });

  if (values.help) {
    process.stdout.write(usage);
    return;
  }

  const allPlatforms = ['github', 'vscode', 'vscode-webview', 'local-reference'];
  const requested = values.platform === 'all'
    ? allPlatforms
    : values.platform.split(',').map((s) => s.trim()).filter(Boolean);
  for (const p of requested) {
    if (!allPlatforms.includes(p)) {
      throw new Error(`Unknown platform ${JSON.stringify(p)}; expected one of ${allPlatforms.join(', ')}`);
    }
  }

  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  const commitSha = detectGitSha();
  const ref = values.ref || commitSha || 'main';
  const outDir = resolve(values['out-dir']);
  const diagnosticsDir = join(outDir, 'diagnostics');
  mkdirSync(outDir, { recursive: true });

  // Resolve VS Code binary once if either vscode or vscode-webview is requested.
  let vscodeExe = null;
  if (requested.includes('vscode') || requested.includes('vscode-webview')) {
    vscodeExe = await resolveVSCodeBinary({ version: 'stable' });
  }

  const runs = [];
  for (const platform of requested) {
    console.log(`Running ${platform} probes...`);
    if (platform === 'local-reference') {
      runs.push(await runLocalReference(manifest, { repoRoot, commitSha }));
    } else if (platform === 'vscode') {
      runs.push(await runVSCode(manifest, { manifestPath, commitSha, vscodeExecutablePath: vscodeExe }));
    } else if (platform === 'vscode-webview') {
      runs.push(await runVSCodeWebviewSmoke(manifest, { commitSha, vscodeExecutablePath: vscodeExe, diagnosticsDir }));
    } else if (platform === 'github') {
      runs.push(await runGitHub(manifest, { repo: values.repo, ref, diagnosticsDir }));
    }
  }

  const diffs = [];
  for (const run of runs) {
    const baselinePath = join(baselinesDir, `${run.platform}.json`);
    const baseline = existsSync(baselinePath) ? JSON.parse(readFileSync(baselinePath, 'utf8')) : null;
    const diff = diffRunAgainstBaseline(run, baseline);
    diffs.push(diff);

    // Persist HTML diagnostics for changed or failed cases so reviewers can inspect exact output.
    const interestingIds = new Set([
      ...diff.regressions.map((x) => x.id),
      ...diff.improvements.map((x) => x.id),
      ...diff.behaviorChanges.map((x) => x.id),
    ]);
    if (interestingIds.size > 0) {
      const htmlDir = join(diagnosticsDir, run.platform);
      mkdirSync(htmlDir, { recursive: true });
      for (const id of interestingIds) {
        if (run.rawHtml?.[id] != null) {
          writeFileSync(join(htmlDir, `${id}.html`), run.rawHtml[id], 'utf8');
        }
      }
    }

    if (values['update-baselines']) {
      if (diff.summary.infraErrors > 0) {
        console.error(`Skipping baseline update for ${run.platform} due to ${diff.summary.infraErrors} infra error(s).`);
      } else {
        mkdirSync(baselinesDir, { recursive: true });
        writeFileSync(baselinePath, JSON.stringify(toBaseline(run), null, 2) + '\n', 'utf8');
        console.log(`Updated baseline: probes/baselines/${run.platform}.json`);
      }
    }
  }

  const fingerprint = computeFingerprint(diffs);
  const runUrl = process.env.GITHUB_SERVER_URL && process.env.GITHUB_REPOSITORY && process.env.GITHUB_RUN_ID
    ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
    : null;
  const markdown = formatDiffMarkdown(diffs, { fingerprint, runUrl });

  const report = {
    generatedAt: new Date().toISOString(),
    sourceRevision: commitSha,
    githubRef: ref,
    fingerprint,
    runUrl,
    meaningfulCount: diffs.reduce((acc, d) => acc + d.summary.meaningfulCount, 0),
    infraErrorCount: diffs.reduce((acc, d) => acc + d.summary.infraErrors, 0),
    diffs,
  };

  writeFileSync(join(outDir, 'report.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');
  writeFileSync(join(outDir, 'report.md'), markdown, 'utf8');
  for (const run of runs) {
    const { rawHtml, ...withoutRaw } = run;
    writeFileSync(join(outDir, `run-${run.platform}.json`), JSON.stringify(withoutRaw, null, 2) + '\n', 'utf8');
  }

  console.log('\n' + markdown);

  if (values['fail-on-infra'] && report.infraErrorCount > 0) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 2;
});
