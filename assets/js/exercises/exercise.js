/**
 * Base class of all part-2 exercises (template method, as in mis-labor).
 * Subclasses implement renderBody(el), evaluate() -> {ok, message, wrong?}, applySolution()
 * and may override markWrong(wrong), clearMarks(), solutionHtml().
 * Catalog entry fields used here: id, level, title, task (HTML), hint?, explanation? (HTML), solution? (code)
 */
class Exercise {
  static count = 0;

  constructor(root, config) {
    this.root = root;
    this.config = config;
    this.uid = `ex-${config.id}`;
  }

  mount() {
    const { id, title, level, task, hint } = this.config;
    const n = ++Exercise.count;
    this.root.className = 'exercise card';
    this.root.dataset.item = id;
    this.root.id = this.uid;
    this.root.setAttribute('aria-labelledby', `${this.uid}-title`);
    this.root.innerHTML = `
      <header class="ex-head">
        <h3 id="${this.uid}-title"><span class="ex-num">Ü${n}</span> ${title}</h3>
        <span class="pill level-${level}">${level}</span>
        <span class="ex-done" ${PlsqlLab.isDone(id) ? '' : 'hidden'}>✓ gelöst</span>
      </header>
      <div class="ex-task">${task}</div>
      <div class="ex-body"></div>
      <div class="ex-actions row">
        <button class="btn primary" type="button" data-act="check">Prüfen</button>
        ${hint ? '<button class="btn" type="button" data-act="hint">Hinweis</button>' : ''}
        <button class="btn" type="button" data-act="solution">Lösung zeigen</button>
        <button class="btn ghost" type="button" data-act="reset">Zurücksetzen</button>
      </div>
      <div class="feedback" role="status" aria-live="polite"></div>
      <div class="ex-hint note warn" hidden>${hint || ''}</div>
      <div class="solution" hidden></div>`;
    this.body = this.root.querySelector('.ex-body');
    this.feedbackEl = this.root.querySelector('.feedback');
    this.renderBody(this.body);
    this.root.querySelector('[data-act="check"]').addEventListener('click', () => this.check());
    this.root.querySelector('[data-act="hint"]')?.addEventListener('click', () => { this.root.querySelector('.ex-hint').hidden = false; });
    this.root.querySelector('[data-act="solution"]').addEventListener('click', () => this.revealSolution());
    this.root.querySelector('[data-act="reset"]').addEventListener('click', () => this.reset());
    return this;
  }

  check() {
    this.clearMarks();
    const res = this.evaluate();
    if (!res.ok && res.wrong) this.markWrong(res.wrong);
    if (res.ok && this.revealed) {
      this.feedback('info', 'Stimmt – aber nach „Lösung zeigen“ zählt die Aufgabe nicht als gelöst. Mit „Zurücksetzen“ kannst du sie selbst lösen.');
      return res;
    }
    this.feedback(res.ok ? 'ok' : 'wrong', res.message);
    if (res.ok) {
      PlsqlLab.mark(this.config.id);
      this.root.querySelector('.ex-done').hidden = false;
    }
    return res;
  }

  revealSolution() {
    this.revealed = true;
    this.clearMarks();
    this.applySolution();
    const box = this.root.querySelector('.solution');
    box.innerHTML = this.solutionHtml();
    box.hidden = !box.innerHTML.trim();
    this.feedback('info', this.solutionMessage());
    PlsqlLab.markSolutionShown(this.config.id);
  }

  reset() {
    this.revealed = false;
    this.clearMarks();
    this.body.innerHTML = '';
    this.renderBody(this.body);
    this.feedbackEl.textContent = '';
    this.feedbackEl.className = 'feedback';
    this.root.querySelector('.solution').hidden = true;
    this.root.querySelector('.ex-hint').hidden = true;
  }

  feedback(kind, message) {
    this.feedbackEl.className = `feedback ${kind}`;
    this.feedbackEl.textContent = '';
    requestAnimationFrame(() => { this.feedbackEl.textContent = (kind === 'ok' ? '✓ ' : kind === 'wrong' ? '✗ ' : '') + message; });
  }

  solutionHtml() {
    const { explanation, solution } = this.config;
    return `${typeof solution === "string" ? CodeBlock.html(solution, { label: "Musterlösung" }) : ""}${explanation ? `<div class="explain">${explanation}</div>` : ''}`;
  }

  solutionMessage() { return 'Lösung eingetragen – vergleiche sie mit deinem Versuch.'; }

  /* hooks */
  renderBody() {}
  evaluate() { return { ok: false, message: '' }; }
  applySolution() {}
  markWrong() {}
  clearMarks() { this.root.querySelectorAll('.is-wrong').forEach((el) => el.classList.remove('is-wrong')); this.root.querySelectorAll('[aria-invalid="true"]').forEach((el) => el.setAttribute('aria-invalid', 'false')); }
}
