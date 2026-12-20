const vscode = require('vscode');

async function activate() {
  const target = process.env.MONITOR_PREVIEW_FILE;
  if (target) {
    await vscode.commands.executeCommand('markdown.showPreview', vscode.Uri.file(target));
  }
}

module.exports = { activate };
