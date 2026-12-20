// Tiered baseline serialization, diffing, deterministic fingerprinting, and Markdown reporting.
import { createHash } from 'node:crypto';

function sortKeys(obj) {
  return Object.fromEntries(Object.keys(obj).sort().map((k) => [k, obj[k]]));
}

export function toBaseline(run) {
  const { durationMs, renderDurationMs, timestamp, screenshots, ...stableMeta } = run.meta ?? {};
  return {
    schemaVersion: 1,
    platform: run.platform,
    meta: stableMeta,
    results: sortKeys(run.results),
  };
}

function sameJson(a, b) {
  return JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
}

export function diffRunAgainstBaseline(run, baseline) {
  const regressions = [];
  const improvements = [];
  const behaviorChanges = [];
  const informational = [];
  const addedCases = [];
  const removedCases = [];
  const infraErrors = [...(run.infraErrors ?? [])];

  const baseResults = baseline?.results ?? {};
  const obsResults = run.results ?? {};

  const allIds = [...new Set([...Object.keys(baseResults), ...Object.keys(obsResults)])].sort();

  for (const id of allIds) {
    const base = baseResults[id];
    const obs = obsResults[id];

    if (!obs) {
      removedCases.push({ id, baseline: base });
      continue;
    }
    if (obs.status === 'infra-error') {
      infraErrors.push(`${id}: ${(obs.reasons ?? ['infra-error']).join('; ')}`);
      continue;
    }
    if (!base) {
      addedCases.push({ id, observed: obs });
      continue;
    }

    const baseOk = Boolean(base.matchesExpectation);
    const obsOk = Boolean(obs.matchesExpectation);
    const entry = {
      id,
      baseline: { status: base.status, matchesExpectation: baseOk, mathCount: base.mathCount, errors: base.errors, reasons: base.reasons },
      observed: { status: obs.status, matchesExpectation: obsOk, mathCount: obs.mathCount, errors: obs.errors, reasons: obs.reasons },
    };

    if (baseOk && !obsOk) {
      regressions.push(entry);
    } else if (!baseOk && obsOk) {
      improvements.push(entry);
    } else if (
      base.status !== obs.status ||
      base.mathCount !== obs.mathCount ||
      !sameJson(base.errors, obs.errors) ||
      !sameJson(base.mtables, obs.mtables)
    ) {
      behaviorChanges.push(entry);
    } else if (!sameJson(base.mathml, obs.mathml)) {
      informational.push({ id, reason: 'normalized MathML changed without status or semantic change' });
    }
  }

  const versionChanged = baseline
    ? !sameJson(baseline.meta?.versions, run.meta?.versions)
    : false;

  const meaningfulCount = regressions.length + improvements.length + behaviorChanges.length;

  return {
    platform: run.platform,
    hasBaseline: Boolean(baseline),
    baselineMeta: baseline?.meta ?? null,
    observedMeta: run.meta ?? null,
    versionChanged,
    summary: {
      total: Object.keys(obsResults).length,
      matchesExpectation: Object.values(obsResults).filter((r) => r.matchesExpectation).length,
      regressions: regressions.length,
      improvements: improvements.length,
      behaviorChanges: behaviorChanges.length,
      informational: informational.length,
      addedCases: addedCases.length,
      removedCases: removedCases.length,
      infraErrors: infraErrors.length,
      meaningfulCount,
    },
    regressions,
    improvements,
    behaviorChanges,
    informational,
    addedCases,
    removedCases,
    infraErrors,
  };
}

export function computeFingerprint(diffs) {
  const tuples = [];
  for (const d of diffs) {
    for (const r of d.regressions) {
      tuples.push([d.platform, 'regression', r.id, r.baseline.status, r.observed.status, r.observed.errors ?? []]);
    }
    for (const imp of d.improvements) {
      tuples.push([d.platform, 'improvement', imp.id, imp.baseline.status, imp.observed.status]);
    }
    for (const bc of d.behaviorChanges) {
      tuples.push([d.platform, 'behavior', bc.id, bc.baseline.status, bc.observed.status, bc.observed.errors ?? []]);
    }
  }
  tuples.sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
  if (tuples.length === 0) return null;
  return createHash('sha256').update(JSON.stringify(tuples)).digest('hex').slice(0, 16);
}

export function formatDiffMarkdown(diffs, { fingerprint = null, runUrl = null } = {}) {
  const lines = ['# Rendering Compatibility Probe Report', ''];
  if (runUrl) lines.push(`Workflow run: ${runUrl}`, '');
  if (fingerprint) lines.push(`Delta fingerprint: \`${fingerprint}\``, '');

  lines.push('| Platform | Cases | Matches | Regressions | Improvements | Behavior changes | Infra errors |');
  lines.push('| --- | ---: | ---: | ---: | ---: | ---: | ---: |');
  for (const d of diffs) {
    const s = d.summary;
    lines.push(`| ${d.platform} | ${s.total} | ${s.matchesExpectation} | ${s.regressions} | ${s.improvements} | ${s.behaviorChanges} | ${s.infraErrors} |`);
  }
  lines.push('');

  for (const d of diffs) {
    lines.push(`## Platform: ${d.platform}`, '');
    const obsVer = d.observedMeta?.versions ? JSON.stringify(d.observedMeta.versions) : 'n/a';
    const baseVer = d.baselineMeta?.versions ? JSON.stringify(d.baselineMeta.versions) : 'none';
    lines.push(`- Observed date: ${d.observedMeta?.date ?? 'n/a'} (versions: \`${obsVer}\`)`);
    lines.push(`- Baseline date: ${d.baselineMeta?.date ?? 'none'} (versions: \`${baseVer}\`)`);
    if (d.versionChanged) lines.push('- Platform version metadata changed since baseline.');
    lines.push('');

    if (d.infraErrors.length > 0) {
      lines.push('### Infrastructure errors', '');
      for (const e of d.infraErrors.slice(0, 30)) lines.push(`- ${e}`);
      if (d.infraErrors.length > 30) lines.push(`- ...and ${d.infraErrors.length - 30} more`);
      lines.push('');
    }

    const renderDeltaTable = (heading, items) => {
      if (items.length === 0) return;
      lines.push(`### ${heading} (${items.length})`, '');
      lines.push('| Case ID | Baseline | Observed | Details |');
      lines.push('| --- | --- | --- | --- |');
      for (const item of items.slice(0, 50)) {
        const detail = (item.observed.reasons ?? item.observed.errors ?? []).join('; ').replace(/\|/g, '\\|').slice(0, 140);
        lines.push(`| \`${item.id}\` | \`${item.baseline.status}\` | \`${item.observed.status}\` | ${detail} |`);
      }
      if (items.length > 50) lines.push('', `_Showing 50 of ${items.length}; see full JSON artifact._`);
      lines.push('');
    };

    renderDeltaTable('Regressions', d.regressions);
    renderDeltaTable('Compatibility improvements', d.improvements);
    renderDeltaTable('Behavioral changes', d.behaviorChanges);

    if (d.summary.informational > 0) {
      lines.push(`_Informational MathML-only diffs (not alerting): ${d.summary.informational}_`, '');
    }
    if (!d.hasBaseline) {
      lines.push('_No committed baseline found for this platform yet._', '');
    }
  }

  return lines.join('\n');
}
