// Tiered baseline serialization, diffing, deterministic fingerprinting, and Markdown reporting.
import { createHash } from 'node:crypto';
import { stripMrowGrouping } from './analyze.mjs';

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

function semanticMathml(list) {
  if (!Array.isArray(list)) return null;
  return list.map(stripMrowGrouping);
}

function hashValue(val) {
  return createHash('sha256').update(JSON.stringify(val ?? null)).digest('hex').slice(0, 12);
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
    const baseSemantic = semanticMathml(base.mathml);
    const obsSemantic = semanticMathml(obs.mathml);
    const semanticMathmlChanged = !sameJson(baseSemantic, obsSemantic);
    const rawMathmlChanged = !sameJson(base.mathml, obs.mathml);

    const entry = {
      id,
      baseline: {
        status: base.status,
        matchesExpectation: baseOk,
        mathCount: base.mathCount,
        display: base.display ?? [],
        mtables: base.mtables,
        errors: base.errors,
        reasons: base.reasons,
        semanticMathmlHash: hashValue(baseSemantic),
      },
      observed: {
        status: obs.status,
        matchesExpectation: obsOk,
        mathCount: obs.mathCount,
        display: obs.display ?? [],
        mtables: obs.mtables,
        errors: obs.errors,
        reasons: obs.reasons,
        semanticMathmlHash: hashValue(obsSemantic),
      },
    };

    if (baseOk && !obsOk) {
      regressions.push(entry);
    } else if (!baseOk && obsOk) {
      improvements.push(entry);
    } else if (
      base.status !== obs.status ||
      base.mathCount !== obs.mathCount ||
      !sameJson(base.display, obs.display) ||
      !sameJson(base.errors, obs.errors) ||
      !sameJson(base.mtables, obs.mtables) ||
      semanticMathmlChanged
    ) {
      if (semanticMathmlChanged && (!entry.observed.reasons || entry.observed.reasons.length === 0)) {
        entry.observed.reasons = ['semantic Presentation MathML changed'];
      }
      behaviorChanges.push(entry);
    } else if (rawMathmlChanged) {
      informational.push({ id, reason: 'attribute-free <mrow> grouping changed without semantic change' });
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
  const tupleOf = (platform, kind, item) => [
    platform,
    kind,
    item.id,
    item.baseline.status,
    item.observed.status,
    item.observed.mathCount,
    item.observed.display ?? [],
    item.observed.mtables ?? null,
    item.observed.errors ?? [],
    item.observed.semanticMathmlHash ?? null,
  ];

  for (const d of diffs) {
    for (const r of d.regressions) tuples.push(tupleOf(d.platform, 'regression', r));
    for (const imp of d.improvements) tuples.push(tupleOf(d.platform, 'improvement', imp));
    for (const bc of d.behaviorChanges) tuples.push(tupleOf(d.platform, 'behavior', bc));
  }
  tuples.sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
  if (tuples.length === 0) return null;
  return createHash('sha256').update(JSON.stringify(tuples)).digest('hex').slice(0, 16);
}

export function computeInfraFingerprint(diffs) {
  const entries = [];
  for (const d of diffs) {
    for (const err of d.infraErrors ?? []) {
      entries.push(`${d.platform}:${err}`);
    }
  }
  entries.sort();
  if (entries.length === 0) return null;
  return `infra-${createHash('sha256').update(JSON.stringify(entries)).digest('hex').slice(0, 16)}`;
}

export function formatDiffMarkdown(diffs, { fingerprint = null, runUrl = null } = {}) {
  const lines = ['# Rendering Compatibility Probe Report', ''];
  if (runUrl) lines.push(`Workflow run: ${runUrl}`, '');
  if (fingerprint) lines.push(`Delta fingerprint: \`${fingerprint}\``, '');

  lines.push('| Platform | Cases | Matches | Regressions | Improvements | Behavior changes | Unmatched (+ / -) | Infra errors |');
  lines.push('| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |');
  for (const d of diffs) {
    const s = d.summary;
    const unmatched = d.hasBaseline ? `+${s.addedCases} / -${s.removedCases}` : 'no baseline';
    lines.push(`| ${d.platform} | ${s.total} | ${s.matchesExpectation} | ${s.regressions} | ${s.improvements} | ${s.behaviorChanges} | ${unmatched} | ${s.infraErrors} |`);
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

    if (d.hasBaseline && (d.addedCases.length > 0 || d.removedCases.length > 0)) {
      lines.push(`### Unmatched baseline coverage (+${d.addedCases.length} added, -${d.removedCases.length} removed)`, '');
      if (d.addedCases.length > 0) {
        const ids = d.addedCases.slice(0, 20).map((c) => `\`${c.id}\``).join(', ');
        lines.push(`- Added (no baseline yet): ${ids}${d.addedCases.length > 20 ? ` (+${d.addedCases.length - 20} more)` : ''}`);
      }
      if (d.removedCases.length > 0) {
        const ids = d.removedCases.slice(0, 20).map((c) => `\`${c.id}\``).join(', ');
        lines.push(`- Removed from catalog: ${ids}${d.removedCases.length > 20 ? ` (+${d.removedCases.length - 20} more)` : ''}`);
      }
      lines.push('');
    }
    if (d.summary.informational > 0) {
      lines.push(`_Informational <mrow>-only grouping diffs (not alerting): ${d.summary.informational}_`, '');
    }
    if (!d.hasBaseline) {
      lines.push('_No committed baseline found for this platform yet._', '');
    }
  }

  return lines.join('\n');
}
