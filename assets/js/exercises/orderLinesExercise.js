/**
 * Parsons problem: bring code lines into order. Drag the handle, or use the ↑/↓ buttons.
 * Lines not needed (distractors) can be moved to the "nicht benötigt" list.
 * Config: lines: [{id, code}], distractors?: [{id, code}], solution: string[] | string[][]
 */
class OrderLinesExercise extends Exercise {
  renderBody(el) {
    const all = [...this.config.lines, ...(this.config.distractors || [])];
    const shuffled = OrderLinesExercise.shuffle(all.map((l) => l.id), this.config.id);
    const hasDistractors = (this.config.distractors || []).length > 0;
    el.innerHTML = `
      <p class="small muted">Ziehe die Zeilen am Griff ⠿ in die richtige Reihenfolge oder verschiebe sie mit ↑ und ↓.${hasDistractors ? ' Zeilen, die nicht dazugehören, legst du mit ✕ zur Seite.' : ''}</p>
      <ol class="lines" aria-label="Programm">${shuffled.map((id) => this.lineHtml(all.find((l) => l.id === id), hasDistractors)).join('')}</ol>
      ${hasDistractors ? '<p class="small muted">Nicht benötigt:</p><ol class="lines aside" aria-label="Nicht benötigt"></ol>' : ''}
      <p class="visually-hidden" aria-live="polite" data-announce></p>`;
    this.list = el.querySelector('.lines');
    this.aside = el.querySelector('.lines.aside');
    DragDrop.sortable(this.list, { handle: '.grip', onChange: (item) => this.announce(item) });
    el.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-mv]');
      if (!b) return;
      const li = b.closest('li'), parent = li.parentElement;
      const items = [...this.body.querySelectorAll('.lines > li')];
      if (b.dataset.mv === 'up' && li.previousElementSibling) DragDrop.flip(items, () => DragDrop.move(parent, li, li.previousElementSibling));
      if (b.dataset.mv === 'down' && li.nextElementSibling) DragDrop.flip(items, () => DragDrop.move(parent, li, li.nextElementSibling.nextElementSibling));
      if (b.dataset.mv === 'aside') DragDrop.flip(items, () => (parent === this.list ? this.aside : this.list).appendChild(li));
      b.focus({ preventScroll: true });
      li.scrollIntoView({ block: 'nearest' });
      this.announce(li);
    });
  }
  lineHtml(line, aside) {
    return `<li data-line="${line.id}">
      <span class="grip" aria-hidden="true">⠿</span>
      <code class="lcode">${CodeBlock.highlightedLines(line.code).join('')}</code>
      <span class="mv">
        <button type="button" class="icon-mini" data-mv="up" aria-label="Zeile nach oben: ${line.code.trim().replace(/"/g, '&quot;')}">↑</button>
        <button type="button" class="icon-mini" data-mv="down" aria-label="Zeile nach unten: ${line.code.trim().replace(/"/g, '&quot;')}">↓</button>
        ${aside ? `<button type="button" class="icon-mini" data-mv="aside" aria-label="Zeile zur Seite legen oder zurückholen: ${line.code.trim().replace(/"/g, '&quot;')}">✕</button>` : ''}
      </span></li>`;
  }
  announce(li) {
    const pos = [...li.parentElement.children].indexOf(li) + 1;
    this.body.querySelector('[data-announce]').textContent = `${li.textContent.trim().split('\n')[0]} – Position ${pos}${li.parentElement === this.aside ? ' bei „nicht benötigt“' : ''}`;
  }
  order() { return [...this.list.children].map((li) => li.dataset.line); }
  evaluate() { return Grading.order(this.order(), this.config.solution); }
  markWrong(wrong) { wrong.forEach((i) => this.list.children[i]?.classList.add('is-wrong')); }
  applySolution() {
    const sol = Array.isArray(this.config.solution[0]) ? this.config.solution[0] : this.config.solution;
    sol.forEach((id) => this.list.appendChild(this.body.querySelector(`[data-line="${id}"]`)));
    if (this.aside) [...this.list.children].filter((li) => !sol.includes(li.dataset.line)).forEach((li) => this.aside.appendChild(li));
  }
  solutionHtml() {
    const sol = Array.isArray(this.config.solution[0]) ? this.config.solution[0] : this.config.solution;
    const code = sol.map((id) => this.config.lines.find((l) => l.id === id).code).join('\n');
    return CodeBlock.html(code, { label: 'Musterlösung' }) + (this.config.explanation ? `<div class="explain">${this.config.explanation}</div>` : '');
  }
  /** Deterministic shuffle (seeded by the exercise id) that never returns the solved order. */
  static shuffle(ids, seed) {
    let h = [...String(seed)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
    const rnd = () => ((h = (h * 1103515245 + 12345) >>> 0) / 2 ** 32);
    const a = [...ids];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    if (a.every((x, i) => x === ids[i]) && a.length > 1) a.push(a.shift());
    return a;
  }
}
