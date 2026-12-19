#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { checkMath } from './math-policy.mjs';

const usage = `Usage: markdown-math [--render] <file... | - | --stdin-batch>

Checks explicit Markdown paths, a single document from stdin (-), or a JSON
array of {path, source} objects from stdin (--stdin-batch). No file discovery.
Use --render to additionally validate extracted formulas with KaTeX.
Exit status: 0 clean, 1 policy violations, 2 invocation or input error.
`;

function main() {
  const { values, positionals } = parseArgs({
    options: {
      render: { type: 'boolean' },
      'stdin-batch': { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
    },
    allowPositionals: true,
  });
  if (values.help) {
    process.stdout.write(usage);
    return;
  }

  let failed = false;
  const check = (path, source) => {
    for (const { line, rule, message } of checkMath(source, { render: values.render })) {
      console.error(`${path}:${line}: [${rule}] ${message}`);
      failed = true;
    }
  };

  if (values['stdin-batch']) {
    if (positionals.length) throw new Error('--stdin-batch cannot be combined with file paths.');
    const documents = JSON.parse(readFileSync(0, 'utf8'));
    if (!Array.isArray(documents) || !documents.every((doc) =>
      doc && typeof doc.path === 'string' && doc.path.length && typeof doc.source === 'string'
    )) throw new Error('--stdin-batch expects an array of {path, source} string pairs.');
    for (const { path, source } of documents) check(path, source);
  } else {
    if (!positionals.length) throw new Error('Pass file paths, - for stdin, or --stdin-batch.');
    if (positionals.includes('-')) {
      if (positionals.length !== 1) throw new Error('Single-document stdin (-) must be used alone.');
      check('<stdin>', readFileSync(0, 'utf8'));
    } else {
      for (const path of positionals) check(path, readFileSync(path, 'utf8'));
    }
  }
  if (failed) process.exitCode = 1;
}

try {
  main();
} catch (error) {
  console.error('markdown-math: ' + error.message);
  process.exitCode = 2;
}
