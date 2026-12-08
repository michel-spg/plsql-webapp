// Checks every chapter catalog: consistent data, solutions pass their own checks, totals match the start page.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { PlsqlCheck } = require('../assets/js/check/plsqlCheck.js');
const { Grading } = require('../assets/js/exercises/grading.js');
const { CHAPTERS } = require('../assets/js/core/chapters.js');

const dir = path.join(__dirname, '../assets/js/chapters');
const chapters = fs.existsSync(dir) ? fs.readdirSync(dir).filter((d) => /^\d\d-/.test(d)).sort() : [];
const load = (d, f) => require(path.join(dir, d, f));

test('at least one chapter catalog exists', () => assert.ok(chapters.length > 0, 'no chapter folders in assets/js/chapters'));

const ids = new Set();
for (const d of chapters) {
  const id = d.slice(0, 2);
  const { exercises } = load(d, 'exercises.js');
  const { demos } = load(d, 'demos.js');

  test(`${d}: chapter total matches demos + exercises and status is ready`, () => {
    const ch = CHAPTERS.find((c) => c.id === id);
    assert.equal(ch.status, 'ready');
    assert.equal(ch.total, demos.length + exercises.length);
  });

  test(`${d}: demos are well-formed`, () => {
    for (const demo of demos) {
      assert.ok(demo.id && demo.title && demo.scenes.length > 1, demo.id);
      assert.ok(!ids.has(demo.id), `duplicate id ${demo.id}`); ids.add(demo.id);
      let code;
      demo.scenes.forEach((s, i) => {
        code = s.code ?? code;
        assert.ok(s.caption, `${demo.id} scene ${i + 1} caption`);
        const n = code ? code.split('\n').length : 0;
        (s.highlight || []).forEach((l) => assert.ok(l >= 1 && l <= n, `${demo.id} scene ${i + 1} highlight ${l} > ${n}`));
        (s.rows?.mark || []).forEach((r) => assert.ok(r < s.rows.rows.length, `${demo.id} scene ${i + 1} row mark`));
        if (code) assert.deepEqual(PlsqlCheck.syntax(code).filter(() => !s.allowSyntaxError), [], `${demo.id} scene ${i + 1} syntax`);
      });
    }
  });

  for (const ex of exercises) {
    test(`${d}: ${ex.id} (${ex.type})`, () => {
      assert.ok(!ids.has(ex.id), `duplicate id ${ex.id}`); ids.add(ex.id);
      assert.ok(ex.title && ex.task && ['leicht', 'mittel', 'schwer'].includes(ex.level), 'title/task/level');
      assert.ok(ex.explanation || ex.hint, 'explanation or hint');
      switch (ex.type) {
        case 'choice':
          assert.ok(ex.correct.length > 0 && ex.correct.every((i) => i >= 0 && i < ex.options.length));
          assert.ok(Grading.choice(ex.correct, ex.correct).ok);
          break;
        case 'match': {
          const cats = new Set(ex.categories.map((c) => c.id));
          assert.deepEqual(Object.keys(ex.solution).sort(), ex.cards.map((c) => c.id).sort());
          assert.ok(Object.values(ex.solution).every((c) => cats.has(c)));
          assert.ok(Grading.match(ex.solution, ex.solution).ok);
          break;
        }
        case 'gap': {
          const gaps = [...ex.code.matchAll(/\{\{(\d+)\}\}/g)].map((m) => Number(m[1]));
          assert.deepEqual(gaps, ex.accepted.map((_, i) => i), 'gap numbering');
          assert.ok(Grading.gaps(ex.accepted.map((a) => a[0]), ex.accepted).ok);
          (ex.choices || []).forEach((c, i) => { if (c) assert.ok(c.includes(ex.accepted[i][0]), `gap ${i} choices contain answer`); });
          break;
        }
        case 'order': {
          const sols = Array.isArray(ex.solution[0]) ? ex.solution : [ex.solution];
          const lineIds = ex.lines.map((l) => l.id).sort();
          sols.forEach((s) => assert.deepEqual([...s].sort(), lineIds, 'solution uses every line once'));
          assert.ok(Grading.order(sols[0], ex.solution).ok);
          const code = sols[0].map((sid) => ex.lines.find((l) => l.id === sid).code).join('\n');
          assert.deepEqual(PlsqlCheck.syntax(code), [], 'ordered code is syntactically fine');
          break;
        }
        case 'output':
          assert.ok(ex.expected.length > 0);
          assert.deepEqual(PlsqlCheck.syntax(ex.code), [], 'code syntax');
          break;
        case 'bug': {
          const n = ex.code.split('\n').length;
          assert.ok(ex.bugLines.length > 0 && ex.bugLines.every((l) => l >= 1 && l <= n));
          assert.ok(ex.kinds.includes(ex.expectedKind));
          break;
        }
        case 'code': {
          const sol = PlsqlCheck.run(ex.solution, ex.rules);
          sol.forEach((r) => assert.ok(r.ok, `solution fails ${r.id}: ${r.hint}`));
          assert.ok(PlsqlCheck.run(ex.starter, ex.rules).some((r) => !r.ok), 'starter must not pass');
          assert.ok(ex.testCall && PlsqlCheck.syntax(ex.testCall).length === 0, 'testCall');
          break;
        }
        default:
          assert.fail(`unknown type ${ex.type}`);
      }
    });
  }
}
