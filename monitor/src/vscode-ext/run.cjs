const fs = require('node:fs');
const path = require('node:path');
const vscode = require('vscode');

function detectBundledKatexVersion() {
  const mathExt = vscode.extensions.getExtension('vscode.markdown-math');
  if (!mathExt) return null;
  const candidates = [
    path.join(mathExt.extensionPath, 'dist', 'extension.js'),
    path.join(mathExt.extensionPath, 'notebook-out', 'katex.js'),
  ];
  for (const file of candidates) {
    try {
      const text = fs.readFileSync(file, 'utf8');
      const m = text.match(/version:"(\d+\.\d+\.\d+)"/) || text.match(/katex@(\d+\.\d+\.\d+)/);
      if (m) return m[1];
    } catch {}
  }
  return null;
}

async function run() {
  const manifestPath = process.env.MONITOR_MANIFEST_PATH;
  const outPath = process.env.MONITOR_VSCODE_OUT;
  if (!manifestPath || !outPath) {
    throw new Error('MONITOR_MANIFEST_PATH and MONITOR_VSCODE_OUT must be set');
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const mathEnabled = vscode.workspace.getConfiguration('markdown').get('math.enabled');
  const bundledKatex = detectBundledKatexVersion();

  const rendered = {};
  const t0 = Date.now();
  for (const entry of manifest.cases) {
    rendered[entry.id] = await vscode.commands.executeCommand('markdown.api.render', entry.source);
  }
  const renderDurationMs = Date.now() - t0;

  fs.writeFileSync(
    outPath,
    JSON.stringify({
      vscodeVersion: vscode.version,
      mathEnabled,
      bundledKatex,
      renderDurationMs,
      rendered,
    }),
    'utf8',
  );
}

module.exports = { run };
