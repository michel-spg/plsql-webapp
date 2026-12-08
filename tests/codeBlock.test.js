const test = require('node:test');
const assert = require('node:assert/strict');
const { CodeBlock } = require('../assets/js/editor/codeBlock.js');

test('a block comment over two lines stays a comment on both lines', () => {
  const lines = CodeBlock.highlightedLines('/* a\nb */ BEGIN');
  assert.equal(lines.length, 2);
  assert.match(lines[0], /^<span class="tok-comment">\/\* a<\/span>$/);
  assert.match(lines[1], /<span class="tok-comment">b \*\/<\/span>/);
  assert.match(lines[1], /tok-keyword">BEGIN/);
});

test('html marks lines and numbers them', () => {
  const h = CodeBlock.html('BEGIN\nNULL;\nEND;', { numbers: true, mark: [2] });
  assert.match(h, /class="cl mark" data-n="2"/);
  assert.equal((h.match(/class="cl/g) || []).length, 3);
});

test('html escapes code', () => {
  assert.match(CodeBlock.html("x := '<b>';"), /&lt;b&gt;/);
});
