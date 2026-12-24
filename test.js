const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const themes = require('./themes');
const { apply, buildCss } = require('./patch');

// Setting enum matches the shipped themes
const props = require('./package.json').contributes.configuration.properties;
assert.deepStrictEqual(props['themesforcc.theme'].enum, ['None', ...Object.keys(themes)]);

// Text is readable (WCAG AA)
const lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
  .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  .reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const bad = [];
for (const [n, t] of Object.entries(themes)) {
  for (const [f, b] of [['fg', 'bg'], ['fg', 'surface'], ['muted', 'bg'], ['muted', 'surface'], ['on', 'accent'], ['red', 'bg'], ['green', 'bg'], ['yellow', 'bg'], ['blue', 'bg']]) {
    if (ratio(t[f], t[b]) < 4.5) bad.push(`${n} ${f}/${b} ${ratio(t[f], t[b]).toFixed(2)}`);
  }
}
for (const [n, { scene, fg, muted }] of Object.entries(themes)) {
  for (const sky of [scene.top, scene.bottom, scene.sun, ...(scene.strip?.svg.match(/#[0-9a-f]{6}/g) ?? [])].filter(Boolean)) {
    for (const c of [fg, muted]) if (ratio(c, sky) < 4.5) bad.push(`${n} ${c} on sky ${sky} ${ratio(c, sky).toFixed(2)}`);
  }
}
// Big shapes that move behind text, like the aurora, count too
const mix = (a, b, o) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * o + parseInt(b.slice(i, i + 2), 16) * (1 - o)).toString(16).padStart(2, '0')).join('');
for (const [n, { scene, fg, muted }] of Object.entries(themes)) {
  for (const [, w, h, fill, o = 1] of (scene.tile ?? '').matchAll(/width="(\d+)" height="(\d+)" fill="(#[0-9a-f]{6})"(?: opacity="([\d.]+)")?/g)) {
    if (w * h < 200) continue;
    for (const c of [fg, muted]) for (const sky of [scene.top, scene.bottom]) if (ratio(c, mix(fill, sky, +o)) < 4.5) bad.push(`${n} ${c} on ${fill} ${o}`);
  }
}
assert.deepStrictEqual([...new Set(bad)], []);

// Scenes loop without a seam, and nothing piles up
for (const [n, { scene: s }] of Object.entries(themes)) {
  if (s.move) assert.ok(s.move.every(Number.isInteger), `${n} loop`);
  const css = buildCss(n);
  assert.ok(!/steps\(|background-position|undefined|NaN/.test(css), `${n} motion`);
  assert.ok(css.includes('svg{--app-claude-orange:#d97757}'), `${n} Claude logo`);
}

// Apply, switch, reapply, uninstall: original bytes come back
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'themesforcc-'));
try {
  const claude = path.join(root, 'anthropic.claude-code-1.0.0');
  const file = path.join(claude, 'webview', 'index.css');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, 'a{color:red}');
  assert.strictEqual(apply(claude, buildCss('Snowfall')), true);
  assert.strictEqual(apply(claude, buildCss('Snowfall')), false);
  apply(claude, buildCss('Autumn', 'b{top:0}'));
  const css = fs.readFileSync(file, 'utf8');
  assert.ok(css.includes(themes.Autumn.bg) && !css.includes(themes.Snowfall.bg) && css.endsWith('b{top:0}'));
  const self = path.join(root, 'themesforcc');
  fs.mkdirSync(self);
  for (const f of ['patch.js', 'themes.js', 'uninstall.js']) fs.copyFileSync(path.join(__dirname, f), path.join(self, f));
  execFileSync(process.execPath, [path.join(self, 'uninstall.js')]);
  assert.strictEqual(fs.readFileSync(file, 'utf8'), 'a{color:red}');
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}
console.log('ok');
