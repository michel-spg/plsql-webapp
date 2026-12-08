const test = require('node:test');
const assert = require('node:assert/strict');
const { Progress } = require('../assets/js/core/progress.js');

function fakeStorage() {
  const data = {};
  return {
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v); },
    removeItem: (k) => { delete data[k]; },
    data,
  };
}

test('markDone counts an item only once', () => {
  const p = new Progress(fakeStorage());
  p.markDone('03', 'ex1');
  p.markDone('03', 'ex1');
  assert.equal(p.count('03'), 1);
});

test('markSolutionShown does not count as done', () => {
  const p = new Progress(fakeStorage());
  p.markSolutionShown('03', 'ex2');
  assert.equal(p.count('03'), 0);
  assert.deepEqual(p.get('03').solutionShown, ['ex2']);
});

test('progress persists under plsql-lab:progress', () => {
  const s = fakeStorage();
  new Progress(s).markDone('01', 'a');
  assert.ok('plsql-lab:progress' in s.data);
  assert.deepEqual(new Progress(s).get('01').done, ['a']);
});

test('works without storage', () => {
  const p = new Progress(null);
  assert.equal(p.count('01'), 0);
  assert.doesNotThrow(() => p.markDone('01', 'a'));
  assert.equal(p.count('01'), 1);
});

test('survives a throwing storage', () => {
  const s = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); }, removeItem() { throw new Error('blocked'); } };
  const p = new Progress(s);
  assert.equal(p.count('01'), 0);
  assert.doesNotThrow(() => p.markDone('01', 'a'));
  assert.doesNotThrow(() => p.reset());
});

test('survives broken JSON', () => {
  const s = fakeStorage();
  s.setItem('plsql-lab:progress', '{kaputt');
  const p = new Progress(s);
  assert.equal(p.count('01'), 0);
  assert.doesNotThrow(() => p.markDone('01', 'a'));
});

test('reset clears everything', () => {
  const s = fakeStorage();
  const p = new Progress(s);
  p.markDone('01', 'a');
  p.markSolutionShown('02', 'b');
  p.reset();
  assert.equal(p.count('01'), 0);
  assert.deepEqual(new Progress(s).get('02'), { done: [], solutionShown: [] });
});
