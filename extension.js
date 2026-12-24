const vscode = require('vscode');
const themes = require('./themes');
const { apply, buildCss } = require('./patch');

async function sync() {
  const config = vscode.workspace.getConfiguration('themesforcc');
  const css = buildCss(config.get('theme'), config.get('customCss'));
  const claude = vscode.extensions.getExtension('anthropic.claude-code');
  if (!claude) {
    if (css) vscode.window.showWarningMessage('Themes for CC: the Claude Code extension is not installed.');
    return;
  }
  try {
    if (!apply(claude.extensionPath, css)) return;
  } catch (e) {
    vscode.window.showErrorMessage(`Themes for CC: ${e.message}`);
    return;
  }
  const pick = await vscode.window.showInformationMessage(
    'Claude Code styling updated. Reload the window to see it. Reloading interrupts any running Claude session.',
    'Reload Window'
  );
  if (pick) vscode.commands.executeCommand('workbench.action.reloadWindow');
}

async function selectTheme() {
  const { Light, HighContrast, HighContrastLight } = vscode.ColorThemeKind;
  const active = vscode.window.activeColorTheme.kind;
  if (active === HighContrast || active === HighContrastLight) {
    vscode.window.showInformationMessage('Themes for CC: themes are off while VS Code uses a high contrast theme.');
    return;
  }
  const kind = active === Light ? 'light' : 'dark';
  const names = Object.keys(themes).filter((n) => themes[n].kind === kind);
  const pick = await vscode.window.showQuickPick(['None', ...names], {
    placeHolder: `Claude Code theme (${kind} themes, to match VS Code)`,
  });
  if (pick) await vscode.workspace.getConfiguration('themesforcc').update('theme', pick, vscode.ConfigurationTarget.Global);
}

exports.activate = (context) => {
  context.subscriptions.push(
    vscode.commands.registerCommand('themesforcc.selectTheme', selectTheme),
    vscode.workspace.onDidChangeConfiguration((e) => e.affectsConfiguration('themesforcc') && sync()),
    vscode.extensions.onDidChange(sync)
  );
  sync(); // Claude Code updates replace its stylesheets, so reapply on startup.
};
