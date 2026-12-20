// Read-only policy-vs-reality audit comparing committed platform baselines against checkMath.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

function readJsonIfExists(path) {
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : null;
}

export async function runPolicyAudit({ repoRoot }) {
  const manifest = JSON.parse(readFileSync(join(repoRoot, 'probes', 'cases.json'), 'utf8'));
  const { checkMath, RULES } = await import(pathToFileURL(join(repoRoot, 'src', 'math-policy.mjs')).href);

  const github = readJsonIfExists(join(repoRoot, 'probes', 'baselines', 'github.json'));
  const vscode = readJsonIfExists(join(repoRoot, 'probes', 'baselines', 'vscode.json'));
  const localRef = readJsonIfExists(join(repoRoot, 'probes', 'baselines', 'local-reference.json'));

  const uncheckedIncompatibilities = [];
  const potentiallyObsoleteRules = [];
  const localVsVSCodeDrift = [];
  const bySuite = {};

  for (const c of manifest.cases) {
    const issues = checkMath(c.source, { render: true });
    const rules = [...new Set(issues.map((i) => i.rule))].sort();
    const gh = github?.results?.[c.id] ?? null;
    const vs = vscode?.results?.[c.id] ?? null;
    const lr = localRef?.results?.[c.id] ?? null;

    if (!bySuite[c.suite]) {
      bySuite[c.suite] = { total: 0, ghPass: 0, vsPass: 0, lrPass: 0, checkerFlagged: 0 };
    }
    bySuite[c.suite].total++;
    if (gh?.matchesExpectation) bySuite[c.suite].ghPass++;
    if (vs?.matchesExpectation) bySuite[c.suite].vsPass++;
    if (lr?.matchesExpectation) bySuite[c.suite].lrPass++;
    if (rules.length > 0) bySuite[c.suite].checkerFlagged++;

    const ghFails = gh && gh.status !== 'infra-error' && !gh.matchesExpectation;
    const vsFails = vs && vs.status !== 'infra-error' && !vs.matchesExpectation;

    if ((ghFails || vsFails) && rules.length === 0) {
      uncheckedIncompatibilities.push({
        id: c.id,
        suite: c.suite,
        title: c.title,
        github: gh ? { status: gh.status, reasons: gh.reasons } : null,
        vscode: vs ? { status: vs.status, reasons: vs.reasons } : null,
      });
    }

    const isExplicitConvention = c.policy?.kind === 'convention';
    const compatRules = rules.filter((r) => RULES[r]?.kind === 'compat');
    if (
      !isExplicitConvention &&
      compatRules.length > 0 &&
      (c.expect?.mathCount ?? 0) > 0 &&
      gh?.matchesExpectation === true &&
      vs?.matchesExpectation === true
    ) {
      potentiallyObsoleteRules.push({
        id: c.id,
        suite: c.suite,
        title: c.title,
        rules: compatRules,
        policyKind: c.policy?.kind ?? null,
      });
    }

    if (
      vs && lr &&
      vs.status !== 'infra-error' &&
      (vs.status !== lr.status || Boolean(vs.matchesExpectation) !== Boolean(lr.matchesExpectation))
    ) {
      localVsVSCodeDrift.push({
        id: c.id,
        suite: c.suite,
        title: c.title,
        vscode: { status: vs.status, matchesExpectation: vs.matchesExpectation },
        localReference: { status: lr.status, matchesExpectation: lr.matchesExpectation },
      });
    }
  }

  return {
    baselinesLoaded: {
      github: Boolean(github),
      vscode: Boolean(vscode),
      localReference: Boolean(localRef),
    },
    versions: {
      github: github?.meta?.versions ?? null,
      vscode: vscode?.meta?.versions ?? null,
      localReference: localRef?.meta?.versions ?? null,
    },
    bySuite,
    uncheckedIncompatibilities,
    potentiallyObsoleteRules,
    localVsVSCodeDrift,
  };
}

export function formatAuditMarkdown(audit) {
  const lines = ['# Policy-vs-Reality Audit', ''];
  lines.push(
    `Baselines loaded: GitHub=${audit.baselinesLoaded.github}, VS Code=${audit.baselinesLoaded.vscode}, local-reference=${audit.baselinesLoaded.localReference}.`,
    '',
  );

  lines.push('## Coverage by suite', '');
  lines.push('| Suite | Cases | GitHub pass | VS Code pass | Local ref pass | Checker flagged |');
  lines.push('| --- | ---: | ---: | ---: | ---: | ---: |');
  for (const [suite, s] of Object.entries(audit.bySuite)) {
    lines.push(`| ${suite} | ${s.total} | ${s.ghPass} | ${s.vsPass} | ${s.lrPass} | ${s.checkerFlagged} |`);
  }
  lines.push('');

  lines.push(`## VS Code vs pinned local-reference drift (${audit.localVsVSCodeDrift.length})`, '');
  if (audit.localVsVSCodeDrift.length === 0) {
    lines.push('None.', '');
  } else {
    lines.push('| Case ID | VS Code | Local reference | Title |');
    lines.push('| --- | --- | --- | --- |');
    for (const item of audit.localVsVSCodeDrift) {
      lines.push(`| \`${item.id}\` | \`${item.vscode.status}\` (${item.vscode.matchesExpectation ? 'pass' : 'fail'}) | \`${item.localReference.status}\` (${item.localReference.matchesExpectation ? 'pass' : 'fail'}) | ${item.title} |`);
    }
    lines.push('');
  }

  lines.push(`## Unchecked platform incompatibilities (${audit.uncheckedIncompatibilities.length})`, '');
  if (audit.uncheckedIncompatibilities.length === 0) {
    lines.push('None.', '');
  } else {
    lines.push('| Case ID | Suite | GitHub | VS Code | Title |');
    lines.push('| --- | --- | --- | --- | --- |');
    for (const item of audit.uncheckedIncompatibilities.slice(0, 80)) {
      const gh = item.github ? `\`${item.github.status}\`` : 'n/a';
      const vs = item.vscode ? `\`${item.vscode.status}\`` : 'n/a';
      lines.push(`| \`${item.id}\` | ${item.suite} | ${gh} | ${vs} | ${item.title} |`);
    }
    if (audit.uncheckedIncompatibilities.length > 80) {
      lines.push('', `_Showing 80 of ${audit.uncheckedIncompatibilities.length}._`);
    }
    lines.push('');
  }

  lines.push(`## Potentially obsolete compatibility rules (${audit.potentiallyObsoleteRules.length})`, '');
  if (audit.potentiallyObsoleteRules.length === 0) {
    lines.push('None.', '');
  } else {
    lines.push('| Case ID | Rules | Policy kind | Title |');
    lines.push('| --- | --- | --- | --- |');
    for (const item of audit.potentiallyObsoleteRules) {
      lines.push(`| \`${item.id}\` | \`${item.rules.join(', ')}\` | ${item.policyKind ?? 'unmarked'} | ${item.title} |`);
    }
    lines.push('');
  }

  return lines.join('\n');
}
