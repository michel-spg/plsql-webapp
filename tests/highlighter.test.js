const test = require('node:test');
const assert = require('node:assert/strict');
const { PlsqlHighlighter } = require('../assets/js/editor/plsqlHighlighter.js');

const SAMPLE = `CREATE OR REPLACE FUNCTION fn_fahrer_name (p_f_id IN Fahrer.F_ID%TYPE) RETURN VARCHAR2 AS
    v_name VARCHAR2(70);
BEGIN
    -- Name zusammensetzen
    SELECT f_vorname || ' ' || f_zuname INTO v_name FROM fahrer WHERE f_id = p_f_id;
    RETURN v_name; /* fertig */
END;
/`;

const types = (src) => PlsqlHighlighter.tokenize(src).filter((t) => t.type !== 'ws');

test('tokens join back to the source', () => {
  assert.equal(PlsqlHighlighter.tokenize(SAMPLE).map((t) => t.text).join(''), SAMPLE);
});

test('a string with doubled quotes is one token', () => {
  const t = types(`v := 'It''s END';`);
  const str = t.filter((x) => x.type === 'string');
  assert.equal(str.length, 1);
  assert.equal(str[0].text, `'It''s END'`);
});

test('comments are comment tokens', () => {
  const t = types('-- END IF\nx /* BEGIN */');
  assert.deepEqual(t.filter((x) => x.type === 'comment').map((x) => x.text), ['-- END IF', '/* BEGIN */']);
  assert.equal(t.some((x) => x.type === 'keyword'), false);
});

test('keywords are case-insensitive', () => {
  assert.equal(types('begin')[0].type, 'keyword');
  assert.equal(types('BeGiN')[0].type, 'keyword');
});

test('assignment and %TYPE are operators', () => {
  const t = types('v_x := 1; Fahrer.F_Zuname%TYPE');
  assert.ok(t.some((x) => x.type === 'operator' && x.text === ':='));
  assert.ok(t.some((x) => x.type === 'operator' && x.text.toUpperCase() === '%TYPE'));
});

test('types, builtins and numbers', () => {
  const t = types('v NUMBER := TRUNC(3.5); dbms_output.put_line(v);');
  assert.equal(t.find((x) => x.text === 'NUMBER').type, 'type');
  assert.equal(t.find((x) => x.text === 'TRUNC').type, 'builtin');
  assert.equal(t.find((x) => x.text === '3.5').type, 'number');
  assert.equal(t.find((x) => x.text === 'dbms_output').type, 'builtin');
  assert.equal(t.find((x) => x.text === 'put_line').type, 'builtin');
});

test('range and label operators', () => {
  const t = types('<<outer>> FOR i IN 1..10 LOOP x => 1');
  for (const op of ['<<', '>>', '..', '=>']) assert.ok(t.some((x) => x.type === 'operator' && x.text === op), op);
  assert.equal(t.find((x) => x.text === '1').type, 'number');
});

test('toHtml escapes and wraps tokens', () => {
  const html = PlsqlHighlighter.toHtml("x := '<a>';");
  assert.match(html, /&lt;a&gt;/);
  assert.match(html, /<span class="tok-operator">:=<\/span>/);
});

test('unterminated string runs to the end', () => {
  const t = PlsqlHighlighter.tokenize("x := 'offen");
  assert.equal(t.at(-1).type, 'string');
  assert.equal(t.map((x) => x.text).join(''), "x := 'offen");
});
