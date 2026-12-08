#!/usr/bin/env node
/**
 * Collects every runnable PL/SQL snippet of a chapter (static examples in the HTML, demo code,
 * exercise solutions and test calls) into dev/kapitelNN-oracle-check.sql, so the teacher can run
 * them once against the real Formel1DB. Intentionally broken snippets (find-the-bug) are skipped.
 * Usage: node tools/oracle-check.mjs 03
 */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);

const id = process.argv[2];
if (!id) { console.error('Usage: node tools/oracle-check.mjs <NN>'); process.exit(1); }
const folder = readdirSync('assets/js/chapters').find((d) => d.startsWith(`${id}-`));
const { demos } = require(`../assets/js/chapters/${folder}/demos.js`);
const { exercises } = require(`../assets/js/chapters/${folder}/exercises.js`);
const html = readFileSync(`${folder}.html`, 'utf8');
const decode = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

const blocks = [];
const seen = new Set();
const add = (title, code) => {
  let c = code.trim();
  if (!c || seen.has(c)) return;
  seen.add(c);
  if (/\b(END|end)\s*\w*;\s*$/.test(c)) c += '\n/';
  blocks.push(`-- ${title}\n${c}`);
};

for (const m of html.matchAll(/<pre[^>]*><code class="plsql">([\s\S]*?)<\/code><\/pre>/g)) {
  const code = decode(m[1]).trim();
  if (/^(DECLARE|BEGIN|CREATE)\b/i.test(code) && /\bEND\b[^;]*;/i.test(code)) add("Beispiel aus der Seite", code);
}
for (const d of demos) {
  let cur;
  const scenes = d.scenes.map((s) => { cur = s.code ?? cur; return { ...s, code: cur }; });
  const codes = [...new Set(scenes.map((s) => s.code).filter(Boolean))];
  codes.forEach((c, i) => {
    const err = scenes.filter((s) => s.code === c).flatMap((s) => s.output || []).find((l) => l.startsWith('ORA-'));
    add(`Demo ${d.id} (${d.title}) ${i + 1}${err ? ` – ERWARTET FEHLER: ${err.split(':')[0]}` : ''}`, c);
  });
}
for (const ex of exercises) {
  if (ex.type === 'code') { add(`${ex.id}: Musterlösung`, ex.solution); add(`${ex.id}: Testaufruf`, ex.testCall); }
  if (ex.type === 'output') add(`${ex.id}: Ausgabe soll sein: ${ex.expected.replace(/\n/g, ' | ')}`, ex.code);
  if (ex.type === 'gap') { let i = 0; add(`${ex.id}: Lückentext gelöst`, ex.code.replace(/\{\{\d+\}\}/g, () => ex.accepted[i++][0])); }
  if (ex.type === 'order') {
    const sol = Array.isArray(ex.solution[0]) ? ex.solution[0] : ex.solution;
    add(`${ex.id}: richtige Reihenfolge`, sol.map((s) => ex.lines.find((l) => l.id === s).code).join('\n'));
  }
}

const out = `/* ============================================================================
   PL/SQL-Labor · Kapitel ${id} – alle lauffähigen Codes der Seite zum Prüfen in Oracle
   Erzeugt mit: node tools/oracle-check.mjs ${id}   (nicht von Hand bearbeiten)
   Formel1DB einspielen, DBMS_OUTPUT einschalten, Skript ausführen (DataGrip: Run SQL Script).
   Fehlerhafte Beispiele (Fehler-finden-Aufgaben) sind bewusst nicht enthalten.
   ============================================================================ */

${blocks.join('\n\n')}
`;
writeFileSync(`dev/kapitel${id}-oracle-check.sql`, out);
console.log(`dev/kapitel${id}-oracle-check.sql: ${blocks.length} Blöcke`);
