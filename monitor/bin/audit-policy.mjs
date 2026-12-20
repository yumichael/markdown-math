#!/usr/bin/env node
// Compare committed platform baselines against checkMath to highlight unchecked incompatibilities and stale rules.
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { formatAuditMarkdown, runPolicyAudit } from '../src/audit.mjs';

const monitorRoot = fileURLToPath(new URL('..', import.meta.url));
const repoRoot = resolve(monitorRoot, '..');

const { values } = parseArgs({
  options: {
    json: { type: 'string' },
    md: { type: 'string' },
  },
});

const audit = await runPolicyAudit({ repoRoot });
const md = formatAuditMarkdown(audit);

if (values.json) writeFileSync(resolve(values.json), JSON.stringify(audit, null, 2) + '\n', 'utf8');
if (values.md) writeFileSync(resolve(values.md), md, 'utf8');

process.stdout.write(md);
