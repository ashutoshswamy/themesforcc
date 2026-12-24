const fs = require('fs');
const path = require('path');
const themes = require('./themes');

const START = '\n/* themesforcc:start */\n';

const tokens = {
  bg: ['sideBar-background', 'editor-background', 'panel-background'],
  surface: ['input-background', 'menu-background', 'textCodeBlock-background', 'textPreformat-background', 'badge-background', 'list-hoverBackground', 'list-inactiveSelectionBackground', 'toolbar-hoverBackground'],
  border: ['input-border', 'inlineChatInput-border', 'widget-border', 'menu-border', 'editorWidget-border', 'sideBarActivityBarTop-border'],
  fg: ['foreground', 'editor-foreground', 'input-foreground', 'menu-foreground', 'textPreformat-foreground', 'badge-foreground', 'list-inactiveSelectionForeground'],
  muted: ['descriptionForeground', 'input-placeholderForeground', 'disabledForeground', 'icon-foreground'],
  accent: ['button-background', 'button-hoverBackground', 'focusBorder', 'inputOption-activeBorder', 'progressBar-background', 'sash-hoverBorder', 'list-activeSelectionBackground', 'menu-selectionBackground', 'panelTitle-activeBorder'],
  on: ['button-foreground', 'list-activeSelectionForeground', 'menu-selectionForeground'],
  green: ['gitDecoration-addedResourceForeground', 'terminal-ansiGreen', 'charts-green'],
  red: ['errorForeground', 'gitDecoration-deletedResourceForeground', 'terminal-ansiRed', 'charts-red'],
  yellow: ['terminal-ansiYellow', 'charts-yellow'],
  blue: ['textLink-foreground', 'textLink-activeForeground', 'terminal-ansiBlue', 'charts-blue'],
};

const FLOOR = 120; // px, height of the strip at the chat floor

const svgUrl = (w, h, body) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" shape-rendering="crispEdges">${body}</svg>`)}")`;

// Hard-edged color bands instead of a smooth gradient.
function bands(top, bottom, n = 12) {
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const [a, b] = [rgb(top), rgb(bottom)];
  const stops = Array.from({ length: n }, (_, i) =>
    `rgb(${a.map((v, k) => Math.round(v + ((b[k] - v) * i) / (n - 1)))}) ${((i * 100) / n).toFixed(2)}% ${(((i + 1) * 100) / n).toFixed(2)}%`);
  return `linear-gradient(${stops})`;
}

function sunSvg(color) {
  const px = 6, r = 12;
  let out = '';
  for (let y = 0; y < r * 2; y++) {
    const half = Math.round(Math.sqrt(r * r - (y - r + .5) ** 2));
    // Gaps near the horizon, like a retro sunset.
    if (y > r && y % 3 === 0) continue;
    out += `<rect x="${(r - half) * px}" y="${y * px}" width="${half * 2 * px}" height="${px}" fill="${color}"/>`;
  }
  return svgUrl(r * 2 * px, r * 2 * px, out);
}

// Drawn on the chat area behind its content. Class names carry a hash per Claude Code build, so match the stable prefix.
function sceneCss(gate, { top, bottom, w, h, tile, move, step, seconds, ground, cap, collect, sun }) {
  const chat = `${gate} [class*="chatContainer_"]`;
  const box = `${chat}>[class*="inputContainer_"]`;
  const moving = [];
  // Claude Code hides scrolled text near the prompt box with flat blocks. They would cover the scene, so ::after takes over that job.
  let css = `${chat}{isolation:isolate;background:${bands(top, bottom)}}
${chat} [class*="messagesContainer_"]{background-color:transparent!important}
${chat} [class*="messageGradient_"],${box}::before,${box}::after{background:none!important;box-shadow:none!important}
${chat} [class*="stickyHeader_"]{background:none!important}
${chat} [class*="turnHeader_"]::before,${chat} [class*="turnHeader_"]::after{background:none!important;pointer-events:none!important}
${chat} [class*="topSpacer_"]{background:${top}!important}
${chat} [data-reply-stamp] [class*="stamp_"]{background:none!important}\n`;

  // Piles rise in pixel steps by sliding the picture up inside its strip.
  const strip = (sel, name, g, rest, floor = 0) => {
    css += `${sel}{content:"";position:absolute;pointer-events:none;image-rendering:pixelated;${rest}}\n`;
    if (!collect || !g) return;
    moving.push(sel);
    css += `${sel}{animation:themesforcc-${name} ${collect}s steps(${g.h / 3}) both}
@keyframes themesforcc-${name}{from{background-position:0 ${floor + g.h}px,0 0}}\n`;
  };
  const fade = `linear-gradient(transparent,${bottom} 70%)`;
  strip(`${chat}::after`, 'ground', ground, `z-index:3;inset:auto 0 0;height:${FLOOR}px;background:${ground ? `${svgUrl(ground.w, ground.h, ground.svg)} 0 ${FLOOR - ground.h}px repeat-x,` : ''}${fade}`, ground && FLOOR - ground.h);
  if (cap) strip(`${chat} fieldset[class*="inputContainer_"]::before`, 'cap', cap, `inset:auto 9px 100%;height:${cap.h}px;background:${svgUrl(cap.w, cap.h, cap.svg)} 0 0 repeat-x`);

  const behind = `${chat}::before`;
  if (sun) css += `${behind}{content:"";position:absolute;z-index:-1;pointer-events:none;inset:0;background:${sunSvg(sun)} 50% calc(100% - 70px) no-repeat}\n`;
  if (tile) {
    moving.push(behind);
    const timing = move ? `steps(${h / step})` : 'steps(4)';
    // Only transform and opacity animate here, so text is not repainted.
    css += `${behind}{content:"";position:absolute;z-index:-1;pointer-events:none;inset:-${h}px -${w}px 0;background:${svgUrl(w, h, tile)};animation:themesforcc ${seconds}s ${timing} infinite}
@keyframes themesforcc{${move ? `to{transform:translate3d(${move[0] * w}px,${move[1] * h}px,0)}` : '50%{opacity:.35}'}}\n`;
  }
  if (moving.length) css += `@media (prefers-reduced-motion:reduce){${moving}{animation:none}}\n`;
  return css;
}

function buildCss(name, customCss = '') {
  const t = Object.hasOwn(themes, name) ? themes[name] : undefined;
  let css = '';
  if (t) {
    const vars = Object.entries(tokens).flatMap(([k, names]) => names.map((n) => `--vscode-${n}:${t[k]}`));
    vars.push(`--app-claude-orange:${t.accent}`);
    // Claude Code puts white text on these two, so cap their lightness.
    const fill = `oklch(from ${t.accent} min(l,.5) c h)!important`;
    // VS Code sets these variables inline on <html>, so only !important wins.
    // The kind gate matters: Claude Code clamps text lightness per kind, so a dark palette in light mode is unreadable.
    const gate = `html:has(body.vscode-${t.kind})`;
    css = `${gate}{${vars.map((v) => v + '!important').join(';')};--app-claude-clay-button-orange:${fill}}
${gate} body{--app-brand-fill-strong:${fill}}\n`;
    css += sceneCss(gate, t.scene);
  }
  return css + customCss;
}

// Our block is always last, so stripping cuts from the marker to the end.
const strip = (s) => s.split(START)[0];

/** Returns true if any stylesheet changed. */
function apply(extensionPath, css) {
  let changed = false;
  let found = false;
  for (const name of ['index.css', 'newLook.css']) {
    const file = path.join(extensionPath, 'webview', name);
    if (!fs.existsSync(file)) continue;
    found = true;
    const old = fs.readFileSync(file, 'utf8');
    const next = strip(old) + (css ? START + css : '');
    if (next === old) continue;
    // Rename is atomic: a crash never leaves Claude Code with half a stylesheet.
    const tmp = `${file}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, next);
    fs.renameSync(tmp, file);
    changed = true;
  }
  if (!found) throw new Error('No known stylesheet found. This Claude Code version may not be supported.');
  return changed;
}

module.exports = { apply, buildCss };
