const test = require('node:test');
const assert = require('node:assert/strict');
const { Grading } = require('../assets/js/exercises/grading.js');

test('choice: same set is ok, order does not matter', () => {
  assert.equal(Grading.choice([2, 0], [0, 2]).ok, true);
  const r = Grading.choice([0], [0, 2]);
  assert.equal(r.ok, false);
  assert.match(r.message, /\S/);
});

test('match: all placed correctly', () => {
  const sol = { a: 'in', b: 'out' };
  assert.equal(Grading.match({ a: 'in', b: 'out' }, sol).ok, true);
  const r = Grading.match({ a: 'out' }, sol);
  assert.equal(r.ok, false);
  assert.deepEqual(r.wrong.sort(), ['a', 'b']);
});

test('gaps: trimmed, case-insensitive, whitespace collapsed', () => {
  assert.equal(Grading.gaps(['  in  out '], [['IN OUT']]).ok, true);
  assert.equal(Grading.gaps(['INTO', '%type'], [['INTO'], ['%TYPE']]).ok, true);
  const r = Grading.gaps(['into', 'type'], [['INTO'], ['%TYPE']]);
  assert.equal(r.ok, false);
  assert.deepEqual(r.wrong, [1]);
});

test('gaps: alternatives per gap', () => {
  assert.equal(Grading.gaps(['IS'], [['AS', 'IS']]).ok, true);
});

test('order: exact sequence, several valid orders, distractors not allowed', () => {
  assert.equal(Grading.order(['a', 'b', 'c'], ['a', 'b', 'c']).ok, true);
  assert.equal(Grading.order(['a', 'c', 'b'], [['a', 'b', 'c'], ['a', 'c', 'b']]).ok, true);
  const r = Grading.order(['b', 'a', 'c'], ['a', 'b', 'c']);
  assert.equal(r.ok, false);
  assert.deepEqual(r.wrong, [0, 1]);
  assert.equal(Grading.order(['a', 'x', 'b', 'c'], ['a', 'b', 'c']).ok, false);
});

test('output: CRLF, trailing spaces and trailing blank lines ignored', () => {
  assert.equal(Grading.output('P1 NOR\r\nP2 PIA  \n\n', 'P1 NOR\nP2 PIA').ok, true);
});

test('output: content stays case-sensitive and reports wrong lines', () => {
  const r = Grading.output('p1 NOR\nP2 PIA', 'P1 NOR\nP2 PIA');
  assert.equal(r.ok, false);
  assert.deepEqual(r.wrong, [1]);
});

test('output: missing lines are wrong', () => {
  const r = Grading.output('P1 NOR', 'P1 NOR\nP2 PIA');
  assert.equal(r.ok, false);
  assert.deepEqual(r.wrong, [2]);
});

test('bug: lines and kind must match', () => {
  assert.equal(Grading.bug([3], [3], 'size', 'size').ok, true);
  assert.equal(Grading.bug([2], [3], 'size', 'size').ok, false);
  assert.equal(Grading.bug([3], [3], 'mode', 'size').ok, false);
  assert.equal(Grading.bug([3, 4], [3], 'size', 'size').ok, false);
});

test('output: leading blank lines are ignored', () => {
  assert.equal(Grading.output('\n\nP1 NOR\nP2 PIA', 'P1 NOR\nP2 PIA').ok, true);
});
