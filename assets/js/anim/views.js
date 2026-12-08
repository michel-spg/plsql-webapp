/** Small renderers used by the step animations. */
const CodeView = {
  /** @param {HTMLElement} el @param {string} code @param {number[]} [highlight] 1-based lines */
  render(el, code, highlight = []) {
    el.innerHTML = code ? CodeBlock.html(code, { numbers: true, mark: highlight }) : '';
    const first = el.querySelector('.cl.mark');
    if (first) { const pre = el.querySelector('pre'); pre.scrollTop = Math.max(0, first.offsetTop - pre.clientHeight / 2); }
  },
};

const VarTable = {
  /**
   * @param {HTMLElement} el
   * @param {Object<string,string>|Object<string,Object<string,string>>} vars flat or grouped ({"Aufrufer": {...}})
   * @param {string[]} [changed] names to highlight
   */
  render(el, vars, changed = []) {
    if (!vars) { el.innerHTML = ''; return; }
    const esc = PlsqlLab.esc;
    const grouped = Object.values(vars).some((v) => v && typeof v === 'object');
    const groups = grouped ? Object.entries(vars) : [['Variablen', vars]];
    el.innerHTML = groups.map(([title, vs]) => `
      <div class="vartable">
        <div class="vt-title">${esc(title)}</div>
        <table><tbody>${Object.entries(vs).map(([k, v]) =>
          `<tr class="${changed.includes(k) ? 'changed' : ''}"><th scope="row"><code>${esc(k)}</code></th><td><code>${v === null ? '<i>NULL</i>' : esc(v)}</code></td></tr>`).join('') || '<tr><td class="muted">–</td></tr>'}</tbody></table>
      </div>`).join('');
  },
};

const OutputConsole = {
  /** @param {HTMLElement} el @param {string[]|undefined} lines */
  render(el, lines) {
    if (!lines) { el.innerHTML = ''; return; }
    el.innerHTML = `<div class="console"><div class="console-title">DBMS_OUTPUT</div>${lines.length
      ? lines.map((l) => `<div class="${l.startsWith('ORA-') ? 'err' : ''}">${PlsqlLab.esc(l)}</div>`).join('')
      : '<div class="dim">(noch keine Ausgabe)</div>'}</div>`;
  },
};

const RowView = {
  /** @param {HTMLElement} el @param {{table: string, columns: string[], rows: object[], mark?: number[], note?: string}|undefined} r */
  render(el, r) {
    if (!r) { el.innerHTML = ''; return; }
    const esc = PlsqlLab.esc, mark = new Set(r.mark || []);
    el.innerHTML = `<div class="rowview"><div class="vt-title">Tabelle ${esc(r.table)}${r.note ? ` · <span class="muted">${esc(r.note)}</span>` : ''}</div>
      <div class="table-wrap"><table class="data"><thead><tr>${r.columns.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead>
      <tbody>${r.rows.map((row, i) => `<tr class="${mark.has(i) ? 'mark' : ''}">${r.columns.map((c) => `<td>${row[c] === null || row[c] === undefined ? '<i>NULL</i>' : esc(row[c])}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
  },
};

/**
 * Mounts a complete step animation: code (left), variables/table/output (right), caption, controls.
 * Marks the demo as done when the last scene is reached.
 */
PlsqlLab.mountStepper = (container, scenes, demoId, label = 'Animation') => {
  container.classList.add('stepper', 'card');
  container.dataset.item = demoId;
  container.innerHTML = `
    <div class="stepper-stage">
      <div class="st-code"></div>
      <div class="st-side"><div class="st-rows"></div><div class="st-vars"></div><div class="st-out"></div></div>
    </div>
    <p class="st-caption" aria-live="polite"></p>`;
  const $ = (s) => container.querySelector(s);
  return new SceneStepper(container, scenes, {
    onRender(scene) {
      CodeView.render($('.st-code'), scene.code, scene.highlight);
      RowView.render($('.st-rows'), scene.rows);
      VarTable.render($('.st-vars'), scene.vars, scene.changed);
      OutputConsole.render($('.st-out'), scene.output);
      $('.st-caption').innerHTML = scene.caption || '';
      $('.stepper-stage').classList.toggle('no-side', !scene.rows && !scene.vars && !scene.output);
    },
    onComplete() { PlsqlLab.mark(demoId); },
  }).init();
};

/**
 * Standard chapter page: shell, highlighted code, step animations, schema panel, exercises.
 * @param {string} id chapter id, e.g. '03'
 * @param {Object<string,string>} demoMounts element id -> demo id
 */
PlsqlLab.mountChapter = (id, demoMounts) => {
  PlsqlLab.initPage({ chapterId: id });
  const demos = Object.fromEntries((PLSQL_DEMOS[id] || []).map((d) => [d.id, d]));
  Object.entries(demoMounts).forEach(([el, demoId]) => PlsqlLab.mountStepper(document.getElementById(el), demos[demoId].scenes, demoId, demos[demoId].title));
  const schema = document.getElementById('schema');
  if (schema) SchemaPanel.mount(schema);
  ExerciseRegistry.mountAll(document.getElementById('exercises'), PLSQL_EXERCISES[id] || []);
  CodeBlock.highlightAll(); // after mounting, so code inside task texts is highlighted too
  PlsqlLab.refresh();
};
