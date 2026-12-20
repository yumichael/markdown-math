#!/usr/bin/env node
// Generate probes/cases.json and probes/generated/*.md deterministically from probes/spec/.
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildArtifacts } from './spec/index.mjs';

const probesDir = fileURLToPath(new URL('.', import.meta.url));
const generatedDir = join(probesDir, 'generated');
const manifestPath = join(probesDir, 'cases.json');

const { manifest, files } = buildArtifacts();

mkdirSync(generatedDir, { recursive: true });
for (const existing of readdirSync(generatedDir)) {
  if (existing.endsWith('.md') && !files.has(existing)) {
    rmSync(join(generatedDir, existing));
  }
}

for (const [filename, content] of files) {
  writeFileSync(join(generatedDir, filename), content, 'utf8');
}
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

console.log(`Generated ${manifest.caseCount} probe cases across ${files.size} files in probes/generated/.`);
for (const entry of manifest.files) {
  console.log(`  ${entry.file}: ${entry.caseCount} cases`);
}
