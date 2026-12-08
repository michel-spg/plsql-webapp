// Correct student variants that the catalog rules must accept (final review findings 4 and 5).
const test = require('node:test');
const assert = require('node:assert/strict');
const { PlsqlCheck } = require('../assets/js/check/plsqlCheck.js');
const { Grading } = require('../assets/js/exercises/grading.js');
const ex = (ch, id) => require(`../assets/js/chapters/${ch}/exercises.js`).exercises.find((e) => e.id === id);
const allOk = (src, rules) => PlsqlCheck.run(src, rules).forEach((r) => assert.ok(r.ok, `${r.id}: ${r.hint}`));

test('e02-order accepts both orders of the two independent declarations', () => {
  const e = ex('02-zuweisung', 'e02-order');
  assert.ok(Grading.order(['l1', 'l3', 'l2', 'l4', 'l5', 'l6', 'l7', 'l8', 'l9'], e.solution).ok);
  assert.ok(Grading.order(['l1', 'l2', 'l3', 'l4', 'l5', 'l6', 'l7', 'l8', 'l9'], e.solution).ok);
});

test('e02-code accepts a table alias and swapped operands', () => {
  const e = ex('02-zuweisung', 'e02-code');
  allOk(e.solution.replace('FROM fahrer\n    WHERE f_kuerzel = v_kuerzel', 'FROM fahrer f\n    WHERE f.f_kuerzel = v_kuerzel'), e.rules);
  allOk(e.solution.replace('WHERE f_kuerzel = v_kuerzel', 'WHERE v_kuerzel = f_kuerzel'), e.rules);
});

test('e03-code-punkte accepts IS NULL handling and a local sum variable', () => {
  const e = ex('03-prozeduren-funktionen', 'e03-code-punkte');
  allOk(`CREATE OR REPLACE PROCEDURE pr_punkte (
    p_f_id   IN  Fahrer.F_ID%TYPE,
    p_jahr   IN  Saison.Sa_Jahr%TYPE,
    p_punkte OUT NUMBER
) AS
BEGIN
    SELECT SUM(e.e_punkte) INTO p_punkte
    FROM ergebnis e JOIN rennen r ON e.e_r_id = r.r_id
    WHERE e.e_f_id = p_f_id AND r.r_sa_jahr = p_jahr;
    IF p_punkte IS NULL THEN
        p_punkte := 0;
    END IF;
END;
/`, e.rules);
  allOk(`CREATE OR REPLACE PROCEDURE pr_punkte (p_f_id IN NUMBER, p_jahr IN NUMBER, p_punkte OUT NUMBER) AS
    v_summe NUMBER;
BEGIN
    SELECT SUM(e_punkte) INTO v_summe
    FROM ergebnis JOIN rennen ON e_r_id = r_id
    WHERE e_f_id = p_f_id AND r_sa_jahr = p_jahr;
    p_punkte := NVL(v_summe, 0);
END;
/`, e.rules);
});

test('chapter 03 has bug tasks for empty parentheses and a missing RETURN', () => {
  const ids = require('../assets/js/chapters/03-prozeduren-funktionen/exercises.js').exercises.map((e) => e.id);
  assert.ok(ids.includes('e03-bug-parens') && ids.includes('e03-bug-return'));
});

test('no procedure name is defined with two different signatures across a chapter', () => {
  const fs = require('node:fs');
  const sql = fs.readFileSync(require('node:path').join(__dirname, '../dev/kapitel03-oracle-check.sql'), 'utf8');
  const heads = [...sql.matchAll(/CREATE OR REPLACE PROCEDURE (\w+)\s*(\([\s\S]*?\))?\s*(AS|IS)/gi)].map((m) => [m[1].toLowerCase(), (m[2] || '').replace(/\s+/g, ' ')]);
  const byName = {};
  heads.forEach(([n, sig]) => { (byName[n] = byName[n] || new Set()).add(sig); });
  Object.entries(byName).forEach(([n, sigs]) => assert.equal(sigs.size, 1, `${n} has ${sigs.size} signatures`));
});
