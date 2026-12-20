import { buildAdjacencyCases } from './adjacency.mjs';
import { buildCollisionsCases } from './collisions.mjs';
import { buildCommandsCases } from './commands.mjs';
import { buildContextsCases } from './contexts.mjs';
import { buildDelimitersCases } from './delimiters.mjs';
import { buildEnvironmentsCases } from './environments.mjs';
import { buildFalsePositivesCases } from './false-positives.mjs';
import { buildUnicodeCases } from './unicode.mjs';

export const SUITES = [
  { name: 'delimiters', title: 'Math delimiters, whitespace, multiline, and consecutive expressions', build: buildDelimitersCases },
  { name: 'adjacency', title: 'Adjacency to letters, digits, punctuation, hyphens, quotes, and Unicode', build: buildAdjacencyCases },
  { name: 'contexts', title: 'Markdown contexts and nesting combinations', build: buildContextsCases },
  { name: 'collisions', title: 'Markdown and LaTeX syntax collisions', build: buildCollisionsCases },
  { name: 'commands', title: 'Representative LaTeX commands, fonts, operators, accents, and macros', build: buildCommandsCases },
  { name: 'environments', title: 'LaTeX environments, alignment, nesting, and row separators', build: buildEnvironmentsCases },
  { name: 'unicode', title: 'Unicode mathematical notation', build: buildUnicodeCases },
  { name: 'false-positives', title: 'False-positive math detection and negative controls', build: buildFalsePositivesCases },
];

export function collectCases() {
  const cases = [];
  const seen = new Set();
  for (const suite of SUITES) {
    for (const c of suite.build()) {
      if (seen.has(c.id)) {
        throw new Error(`Duplicate probe case id: ${c.id}`);
      }
      seen.add(c.id);
      cases.push(c);
    }
  }
  return cases;
}

export function renderMarkdownFiles(cases) {
  // Group cases into generated files: one file per suite, plus isolated files for unclosed syntax.
  const groups = new Map();
  for (const c of cases) {
    const fileKey = c.isolatedFile ?? c.suite;
    if (!groups.has(fileKey)) groups.set(fileKey, []);
    groups.get(fileKey).push(c);
  }

  const suiteTitles = new Map(SUITES.map((s) => [s.name, s.title]));
  const files = new Map();

  for (const [fileKey, fileCases] of groups) {
    const isIsolated = fileCases.some((c) => Boolean(c.isolatedFile));
    const title = suiteTitles.get(fileKey) ?? `Isolated probe: ${fileKey}`;
    const lines = [
      `# Probe suite: ${title}`,
      '',
      'Generated from `probes/spec/` by `probes/build.mjs`. Do not edit by hand.',
      '',
      `PROBE_CANARY_START ${fileKey}.top.pos`,
      '',
      'Canary positive: $x^2+\\tau$.',
      '',
      `PROBE_CANARY_END ${fileKey}.top.pos`,
      '',
      `PROBE_CANARY_START ${fileKey}.top.neg`,
      '',
      'Canary negative: `$x^2+\\tau$`.',
      '',
      `PROBE_CANARY_END ${fileKey}.top.neg`,
      '',
    ];

    for (const c of fileCases) {
      lines.push(`PROBE_BEGIN ${c.id}`);
      lines.push('');
      lines.push(c.source);
      lines.push('');
      lines.push(`PROBE_END ${c.id}`);
      lines.push('');
    }

    // Bottom canary catches bleed-through (skipped only for unclosed block display where bleed-through is tested intentionally)
    if (!isIsolated) {
      lines.push(`PROBE_CANARY_START ${fileKey}.bottom.pos`);
      lines.push('');
      lines.push('Canary positive bottom: $x^2+\\tau$.');
      lines.push('');
      lines.push(`PROBE_CANARY_END ${fileKey}.bottom.pos`);
      lines.push('');
    }

    files.set(`${fileKey}.md`, lines.join('\n'));
  }

  return files;
}

export function buildArtifacts() {
  const cases = collectCases();
  const files = renderMarkdownFiles(cases);
  const manifest = {
    schemaVersion: 1,
    generatedBy: 'probes/build.mjs',
    caseCount: cases.length,
    files: [...files.keys()].sort().map((file) => ({
      file,
      caseCount: cases.filter((c) => `${c.isolatedFile ?? c.suite}.md` === file).length,
    })),
    cases: cases.map((c) => ({
      ...c,
      file: `${c.isolatedFile ?? c.suite}.md`,
    })),
  };
  return { manifest, files };
}
