// VS Code runs this after uninstall, without the vscode API. Claude Code is installed next to us.
const fs = require('fs');
const path = require('path');
const { apply } = require('./patch');

const root = path.dirname(__dirname);
for (const dir of fs.readdirSync(root)) {
  if (!dir.startsWith('anthropic.claude-code-')) continue;
  try { apply(path.join(root, dir), ''); } catch (e) { console.error(e.message); }
}
