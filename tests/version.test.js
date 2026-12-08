// Every local CSS/JS reference in every HTML page carries the same ?v= version (cache busting on GitHub Pages).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const pages = [...fs.readdirSync(root).filter((f) => f.endsWith('.html')), ...fs.readdirSync(path.join(root, 'dev')).filter((f) => f.endsWith('.html')).map((f) => `dev/${f}`)];

test('all local CSS and JS references use one version', () => {
  const versions = new Set();
  for (const p of pages) {
    const html = fs.readFileSync(path.join(root, p), 'utf8');
    const refs = [...html.matchAll(/(?:src|href)="(assets\/[^"]+\.(?:js|css)(?:\?[^"]*)?)"/g)].map((m) => m[1]);
    assert.ok(refs.length > 0, `${p} has no asset references`);
    for (const r of refs) {
      const m = /\?v=([\w.-]+)$/.exec(r);
      assert.ok(m, `${p}: ${r} has no ?v=`);
      versions.add(m[1]);
    }
  }
  assert.equal(versions.size, 1, `different versions: ${[...versions].join(', ')}`);
});
