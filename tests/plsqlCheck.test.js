const test = require('node:test');
const assert = require('node:assert/strict');
const { PlsqlCheck } = require('../assets/js/check/plsqlCheck.js');

const FN_ALTER = `CREATE OR REPLACE FUNCTION fn_alter (p_f_id IN Fahrer.F_ID%TYPE) RETURN NUMBER AS
    v_geb DATE;
BEGIN
    SELECT f_gebdatum INTO v_geb FROM fahrer WHERE f_id = p_f_id;
    RETURN TRUNC(MONTHS_BETWEEN(SYSDATE, v_geb) / 12);
END;
/`;

const RULES = {
  signature: { kind: 'function', name: 'fn_alter', params: [{ name: 'p_f_id', mode: 'in' }], returns: 'number' },
  requires: [{ pattern: 'select .* into', label: 'SELECT … INTO', hint: 'Lies das Geburtsdatum mit SELECT … INTO.' },
             { pattern: '%type', label: '%TYPE', hint: 'Binde den Parametertyp mit %TYPE an die Spalte.' }],
  forbids: [{ pattern: 'dbms_output', label: 'kein dbms_output', hint: 'Eine Funktion liefert ihr Ergebnis mit RETURN.' }],
  naming: true,
};

const allOk = (res) => res.forEach((r) => assert.ok(r.ok, `${r.id}: ${r.label} – ${r.hint}`));
const item = (res, id) => { const r = res.find((x) => x.id === id); assert.ok(r, `missing check ${id}`); return r; };

test('correct solution passes every check, syntax first', () => {
  const res = PlsqlCheck.run(FN_ALTER, RULES);
  assert.equal(res[0].id, 'syntax');
  allOk(res);
});

test('common correct variants pass', () => {
  const lower = FN_ALTER.toLowerCase();
  const withIs = FN_ALTER.replace(') RETURN NUMBER AS', ') RETURN NUMBER IS');
  const noReplace = FN_ALTER.replace('CREATE OR REPLACE', 'CREATE');
  const spaced = FN_ALTER.replace(/\n/g, '\n\n   ').replace('/', '');
  const noMode = FN_ALTER.replace('p_f_id IN Fahrer', 'p_f_id Fahrer');
  for (const v of [lower, withIs, noReplace, spaced, noMode]) allOk(PlsqlCheck.run(v, RULES));
});

test('parameter type with size fails the signature', () => {
  const src = 'CREATE OR REPLACE PROCEDURE pr_gruss (p_name IN VARCHAR2(30)) AS BEGIN NULL; END;';
  const res = PlsqlCheck.run(src, { signature: { kind: 'procedure', name: 'pr_gruss', params: [{ name: 'p_name', mode: 'in' }] } });
  const r = item(res, 'sig-nosize');
  assert.equal(r.ok, false);
  assert.match(r.hint, /ohne Größenangabe/);
});

test('empty parentheses fail', () => {
  const src = 'CREATE PROCEDURE pr_x() AS BEGIN NULL; END;';
  const r = item(PlsqlCheck.run(src, { signature: { kind: 'procedure', name: 'pr_x', params: [] } }), 'sig-parens');
  assert.equal(r.ok, false);
  assert.match(r.hint, /keine leeren Klammern/i);
});

test('wrong parameter mode fails', () => {
  const src = 'CREATE PROCEDURE pr_p (p_a IN NUMBER, p_b IN NUMBER) AS BEGIN p_b := p_a; END;';
  const r = item(PlsqlCheck.run(src, { signature: { kind: 'procedure', name: 'pr_p', params: [{ name: 'p_a', mode: 'in' }, { name: 'p_b', mode: 'out' }] } }), 'sig-params');
  assert.equal(r.ok, false);
  assert.match(r.hint, /p_b/);
});

test('procedure instead of function fails the kind check', () => {
  const src = 'CREATE PROCEDURE fn_alter (p_f_id IN NUMBER) AS BEGIN NULL; END;';
  assert.equal(item(PlsqlCheck.run(src, RULES), 'sig-kind').ok, false);
});

test('function without RETURN statement fails', () => {
  const src = 'CREATE FUNCTION fn_alter (p_f_id IN Fahrer.F_ID%TYPE) RETURN NUMBER AS BEGIN NULL; END;';
  assert.equal(item(PlsqlCheck.run(src, RULES), 'sig-return-stmt').ok, false);
});

test('missing END IF is reported at the IF line', () => {
  const src = 'BEGIN\n  IF 1 = 1 THEN\n    NULL;\nEND;';
  const errs = PlsqlCheck.syntax(src);
  assert.ok(errs.length > 0);
  assert.equal(errs[0].line, 2);
  assert.match(errs[0].message, /END IF/);
});

test('ELSEIF gets its own message', () => {
  const errs = PlsqlCheck.syntax('BEGIN IF x THEN NULL; ELSEIF y THEN NULL; END IF; END;');
  assert.ok(errs.some((e) => /ELSIF/.test(e.message)));
});

test('loops, case statements and case expressions balance', () => {
  const src = `BEGIN
  <<aussen>>
  FOR i IN 1..3 LOOP
    WHILE x < 3 LOOP x := x + 1; END LOOP;
    CASE i WHEN 1 THEN NULL; ELSE NULL; END CASE;
    v := CASE WHEN i > 1 THEN 'a' ELSE 'b' END;
    EXIT aussen WHEN i = 2;
  END LOOP aussen;
END;`;
  assert.deepEqual(PlsqlCheck.syntax(src), []);
});

test('missing END LOOP, open string and parentheses are reported', () => {
  assert.match(PlsqlCheck.syntax('BEGIN\nFOR i IN 1..3 LOOP\nNULL;\nEND;')[0].message, /END LOOP/);
  assert.ok(PlsqlCheck.syntax("BEGIN x := 'offen; END;").some((e) => /String/.test(e.message)));
  assert.ok(PlsqlCheck.syntax('BEGIN x := (1 + 2; END;').some((e) => /Klammer/.test(e.message)));
});

test('missing semicolon after END is reported', () => {
  assert.ok(PlsqlCheck.syntax('BEGIN NULL; END').some((e) => /Strichpunkt/.test(e.message)));
});

test('keywords in comments and strings do not satisfy requires', () => {
  const src = `CREATE FUNCTION fn_alter (p_f_id IN Fahrer.F_ID%TYPE) RETURN NUMBER AS
BEGIN
  -- SELECT f_gebdatum INTO v_geb FROM fahrer
  RETURN LENGTH('SELECT x INTO y');
END;`;
  assert.equal(PlsqlCheck.run(src, RULES).find((r) => r.label === 'SELECT … INTO').ok, false);
});

test('keywords in strings do not trigger forbids', () => {
  const src = FN_ALTER.replace('RETURN TRUNC', "v_geb := v_geb; -- dbms_output\n    RETURN LENGTH('dbms_output') + TRUNC");
  assert.equal(PlsqlCheck.run(src, RULES).find((r) => r.label === 'kein dbms_output').ok, true);
});

test('keywords in strings do not break the block balance', () => {
  assert.deepEqual(PlsqlCheck.syntax("BEGIN v := 'END IF; BEGIN'; END;"), []);
});

test('naming flags variables without prefix', () => {
  const src = FN_ALTER.replace('v_geb DATE;', 'v_geb DATE;\n    zahl NUMBER;');
  const r = item(PlsqlCheck.run(src, RULES), 'naming');
  assert.equal(r.ok, false);
  assert.match(r.hint, /zahl/);
  assert.match(r.hint, /v_/);
});

test('naming accepts constants with k_ and checks anonymous blocks', () => {
  const ok = 'DECLARE k_pi CONSTANT NUMBER := 3.14159; v_r NUMBER := 10; BEGIN NULL; END;';
  assert.equal(item(PlsqlCheck.run(ok, { naming: true }), 'naming').ok, true);
  const bad = 'DECLARE pi CONSTANT NUMBER := 3.14159; BEGIN NULL; END;';
  assert.match(item(PlsqlCheck.run(bad, { naming: true }), 'naming').hint, /k_/);
});

test('normalize strips comments, masks strings, lowercases and drops the slash', () => {
  assert.equal(PlsqlCheck.normalize("SELECT  'A b'  -- x\n INTO v FROM dual;\n/"), "select '§' into v from dual ;");
});

/* ---- final review: missing semicolons between statements ---- */
const semi = (src) => PlsqlCheck.syntax(src).filter((e) => /Strichpunkt/.test(e.message));

test('missing semicolon after NULL before END is reported', () => {
  assert.ok(semi('BEGIN NULL END;').length > 0);
  assert.ok(semi('BEGIN IF 1 = 1 THEN NULL END IF; END;').length > 0);
});

test('missing semicolons between assignments, calls and declarations are reported with the line', () => {
  const src = `DECLARE
    v_a NUMBER
    v_b NUMBER := 2;
BEGIN
    v_a := 1
    dbms_output.put_line(v_a);
    v_b := v_a
    v_a := 3;
END;`;
  const lines = semi(src).map((e) => e.line);
  assert.deepEqual(lines, [2, 5, 7]);
});

test('missing semicolon before SELECT, UPDATE and RETURN is reported', () => {
  assert.ok(semi("BEGIN v_a := 1\n UPDATE fahrer SET f_nummer = 1; END;").length > 0);
  assert.ok(semi("BEGIN v_a := 'x'\n SELECT 1 INTO v_a FROM dual; END;").length > 0);
  assert.ok(semi('CREATE FUNCTION fn_x RETURN NUMBER AS BEGIN v_a := 1\n RETURN v_a; END;').length > 0);
});

test('e02 solution with two semicolons removed fails the syntax check', () => {
  const src = `DECLARE
    v_kuerzel Fahrer.F_Kuerzel%TYPE := 'NOR';
    v_nummer  Fahrer.F_Nummer%TYPE
BEGIN
    SELECT f_nummer INTO v_nummer FROM fahrer WHERE f_kuerzel = v_kuerzel
    dbms_output.put_line(v_nummer);
END;`;
  assert.deepEqual(semi(src).map((e) => e.line), [3, 5]);
});

test('no false positives for multi-line SQL, cursors, joins, CASE, labels and named blocks', () => {
  const ok = [
    `DECLARE
    CURSOR c_f IS
        SELECT f_id,
               f_zuname
        FROM fahrer;
    v_x Fahrer.F_ID%TYPE := 1;
BEGIN
    SELECT NVL(SUM(e.e_punkte), 0)
    INTO v_x
    FROM ergebnis e JOIN rennen r ON e.e_r_id = r.r_id
    WHERE e.e_f_id = v_x AND r.r_sa_jahr = 2024;
    INSERT INTO fahrer (f_id, f_zuname)
    SELECT 99, 'X' FROM dual;
    UPDATE fahrer SET f_nummer = 1 WHERE f_id = 1;
    <<aussen>>
    FOR v_i IN 1..3 LOOP
        CASE WHEN v_i = 1 THEN v_x := 1; ELSE v_x := CASE v_i WHEN 2 THEN 2 ELSE 3 END; END CASE;
        EXIT aussen WHEN v_i = 2;
    END LOOP aussen;
    dbms_output.put_line(TO_CHAR(v_x) || fn_x(1));
EXCEPTION
    WHEN NO_DATA_FOUND THEN
        NULL;
END;`,
    `CREATE OR REPLACE PROCEDURE pr_x (
    p_a IN NUMBER,
    p_b OUT NUMBER
) AS
    v_c NUMBER := 0;
BEGIN
    IF p_a IS NULL THEN
        p_b := 0;
    ELSIF p_a > 1 THEN
        p_b := p_a;
    END IF;
END;
/`,
    "SELECT e_platz, fn_einstufung(e_platz) AS x\nFROM ergebnis\nWHERE e_r_id = 9\nORDER BY e_platz NULLS LAST;",
    'BEGIN FOR r IN (SELECT f_id FROM fahrer) LOOP NULL; END LOOP; END;',
  ];
  for (const src of ok) assert.deepEqual(PlsqlCheck.syntax(src), [], src.slice(0, 40));
});

/* ---- deferred minors ---- */
test('a CASE statement closed with plain END is reported', () => {
  const errs = PlsqlCheck.syntax("BEGIN\n  CASE v_x\n    WHEN 1 THEN NULL;\n  END;\nEND;");
  assert.ok(errs.some((e) => /END CASE/.test(e.message)), JSON.stringify(errs));
});

test('CASE expressions closed with END stay valid', () => {
  assert.deepEqual(PlsqlCheck.syntax("BEGIN v := CASE WHEN 1 = 1 THEN 'a' ELSE 'b' END; RETURN CASE v WHEN 'a' THEN 1 END; END;"), []);
});
