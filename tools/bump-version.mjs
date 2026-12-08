#!/usr/bin/env node
/**
 * Sets the cache-busting version (?v=…) on every local CSS/JS reference in all HTML pages.
 * Run before each push that changes CSS or JS:  node tools/bump-version.mjs
 * Default version: current date and time (YYYYMMDDHHMM); or pass one: node tools/bump-version.mjs 3
 */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const now = new Date();
const pad = (n) => String(n).padStart(2, '0');
const version = process.argv[2] || `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(now.getHours())}${pad(now.getMinutes())}`;
const pages = [...readdirSync('.').filter((f) => f.endsWith('.html')), ...readdirSync('dev').filter((f) => f.endsWith('.html')).map((f) => `dev/${f}`)];

for (const p of pages) {
  const html = readFileSync(p, 'utf8');
  const out = html.replace(/((?:src|href)="assets\/[^"?]+\.(?:js|css))(?:\?v=[\w.-]+)?"/g, `$1?v=${version}"`);
  if (out !== html) writeFileSync(p, out);
}
console.log(`version ${version} set in ${pages.length} pages`);
