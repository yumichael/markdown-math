#!/usr/bin/env node
// Deduplicated rolling GitHub issue notifications for probe changes and infrastructure errors.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { computeInfraFingerprint } from '../src/diff.mjs';

const { values } = parseArgs({
  options: {
    report: { type: 'string' },
    markdown: { type: 'string' },
    'dry-run': { type: 'boolean', default: false },
  },
});

if (!values.report || !values.markdown) {
  console.error('Usage: notify-issue.mjs --report <report.json> --markdown <report.md> [--dry-run]');
  process.exit(2);
}

const report = JSON.parse(readFileSync(resolve(values.report), 'utf8'));
const markdown = readFileSync(resolve(values.markdown), 'utf8');
const token = process.env.GITHUB_TOKEN;
const repo = process.env.GITHUB_REPOSITORY;

async function ghApi(path, { method = 'GET', body } = {}) {
  const res = await fetch(`https://api.github.com/repos/${repo}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'markdown-math-probe-monitor',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`GitHub API ${method} ${path} failed (${res.status}): ${text}`);
  }
  return res.status === 204 ? null : res.json();
}

async function ensureLabel(name, color, description) {
  try {
    await ghApi('/labels', { method: 'POST', body: { name, color, description } });
  } catch {
    // Label likely already exists; ignore.
  }
}

function extractMarker(text, key) {
  const m = (text ?? '').match(new RegExp(`<!--\\s*${key}:\\s*([a-z0-9-]+)\\s*-->`));
  return m ? m[1] : null;
}

async function handleRollingIssue({ label, color, description, title, markerKey, fingerprint, body, hasAlert }) {
  if (values['dry-run']) {
    console.log(`[dry-run] label=${label} hasAlert=${hasAlert} fingerprint=${fingerprint}`);
    return;
  }
  if (!token || !repo) {
    throw new Error('GITHUB_TOKEN and GITHUB_REPOSITORY must be set when not using --dry-run');
  }

  const openIssues = await ghApi(`/issues?state=open&labels=${encodeURIComponent(label)}&per_page=10`);
  const existing = openIssues[0] ?? null;

  if (!hasAlert) {
    if (existing) {
      const prev = extractMarker(existing.body, markerKey);
      if (prev !== 'resolved') {
        await ghApi(`/issues/${existing.number}/comments`, {
          method: 'POST',
          body: {
            body: `Latest probe run (${report.generatedAt.slice(0, 10)}) shows no remaining ${label} alerts.${report.runUrl ? `\n\nRun: ${report.runUrl}` : ''}`,
          },
        });
        const updatedBody = (existing.body ?? '').replace(
          new RegExp(`<!--\\s*${markerKey}:\\s*[a-z0-9-]+\\s*-->`),
          `<!-- ${markerKey}: resolved -->`,
        );
        await ghApi(`/issues/${existing.number}`, { method: 'PATCH', body: { body: updatedBody } });
        console.log(`Posted resolution notice on #${existing.number}.`);
      }
    }
    return;
  }

  const marker = `<!-- ${markerKey}: ${fingerprint} -->`;
  if (existing) {
    const prev = extractMarker(existing.body, markerKey);
    if (prev === fingerprint) {
      console.log(`Open issue #${existing.number} already matches ${markerKey}=${fingerprint}; skipping duplicate notification.`);
      return;
    }
    await ghApi(`/issues/${existing.number}/comments`, {
      method: 'POST',
      body: { body: `Updated probe findings (${report.generatedAt.slice(0, 10)}):\n\n${body}\n\n${marker}` },
    });
    const nextBody = prev
      ? existing.body.replace(new RegExp(`<!--\\s*${markerKey}:\\s*[a-z0-9-]+\\s*-->`), marker)
      : `${existing.body}\n\n${marker}`;
    await ghApi(`/issues/${existing.number}`, { method: 'PATCH', body: { body: nextBody } });
    console.log(`Updated rolling issue #${existing.number} with new fingerprint ${fingerprint}.`);
    return;
  }

  await ensureLabel(label, color, description);
  const created = await ghApi('/issues', {
    method: 'POST',
    body: {
      title,
      labels: [label],
      body: `${body}\n\n${marker}`,
    },
  });
  console.log(`Opened rolling tracking issue #${created.number} (${label}).`);
}

const compatBody = [
  markdown,
  '---',
  'To review and refresh baselines locally after verifying the evidence:',
  '```sh',
  './monitor/bin/run-probes.mjs --update-baselines',
  './monitor/bin/audit-policy.mjs',
  '```',
  '_Automated probe runs never modify `GUIDE.md` or `src/math-policy.mjs`._',
].join('\n');

if (report.meaningfulCount > 0 || report.infraErrorCount === 0) {
  await handleRollingIssue({
    label: 'probe-monitor',
    color: '0e8a16',
    description: 'Automated rendering compatibility monitor findings',
    title: 'Rendering compatibility probe changes detected',
    markerKey: 'probe-fingerprint',
    fingerprint: report.fingerprint ?? 'none',
    body: compatBody,
    hasAlert: report.meaningfulCount > 0,
  });
} else {
  console.log('Skipping probe-monitor resolution check because run had infrastructure errors.');
}

if (report.infraErrorCount > 0 || !values['dry-run']) {
  const infraLines = report.diffs
    .filter((d) => d.infraErrors.length > 0)
    .map((d) => `### ${d.platform}\n\n${d.infraErrors.map((e) => `- ${e}`).join('\n')}`);
  const infraFingerprint = computeInfraFingerprint(report.diffs) ?? 'none';
  await handleRollingIssue({
    label: 'probe-infra',
    color: 'd93f0b',
    description: 'Rendering compatibility monitor infrastructure failures',
    title: 'Rendering compatibility monitor infrastructure failure',
    markerKey: 'infra-fingerprint',
    fingerprint: infraFingerprint,
    body: [
      `Probe monitor encountered ${report.infraErrorCount} infrastructure error(s). Compatibility baselines were not treated as regressions.`,
      report.runUrl ? `\nWorkflow run: ${report.runUrl}` : '',
      '',
      ...infraLines,
    ].join('\n'),
    hasAlert: report.infraErrorCount > 0,
  });
}
