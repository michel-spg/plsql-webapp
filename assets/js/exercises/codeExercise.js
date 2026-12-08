/**
 * Free PL/SQL code with a structural check (PlsqlCheck). The check never claims the code runs.
 * Config: starter, rules, solution, testCall
 */
class CodeExercise extends Exercise {
  renderBody(el) {
    el.innerHTML = `<div class="editor-host"></div>
      <ul class="checklist" aria-label="Prüfpunkte" hidden></ul>
      <div class="testcall">
        <p class="small">So testest du in DataGrip/DBeaver gegen die Formel1DB (DBMS_OUTPUT einschalten):</p>
        <div class="copywrap">
          ${CodeBlock.html(this.config.testCall).replace('<pre class="code"', `<pre class="code" id="${this.uid}-test"`)}
          <span class="copy"><button type="button" class="copy-btn" command="--copy" commandfor="${this.uid}-test" aria-label="Testaufruf kopieren">Kopieren</button><span class="tip" role="status"></span></span>
        </div>
      </div>`;
    this.editor = new CodeEditor(el.querySelector('.editor-host'), { id: this.config.id, initial: this.config.starter, label: `Code für ${this.config.title}`, storage: PlsqlLab.storage });
  }
  reset() { this.editor.reset(); super.reset(); }
  evaluate() {
    const res = PlsqlCheck.run(this.editor.value, this.config.rules);
    const list = this.body.querySelector('.checklist');
    list.hidden = false;
    list.innerHTML = res.map((r) => `<li class="${r.ok ? 'ok' : 'bad'}"><span aria-hidden="true">${r.ok ? '✓' : '✗'}</span> <span class="visually-hidden">${r.ok ? 'erfüllt:' : 'nicht erfüllt:'}</span>${r.label}${!r.ok && r.hint ? `<small>${PlsqlLab.esc(r.hint)}</small>` : ''}</li>`).join('');
    const bad = res.filter((r) => !r.ok).length;
    return { ok: bad === 0, message: bad === 0
      ? 'Alle Prüfpunkte erfüllt. Die Prüfung ersetzt keinen Test in Oracle – führe den Testaufruf unten aus.'
      : `${bad} Prüfpunkt(e) noch nicht erfüllt – siehe Liste.` };
  }
  /* the student's draft stays untouched: the sample solution is shown read-only below it */
  applySolution() {}
  solutionMessage() { return 'Die Musterlösung steht unter deinem Code – dein Versuch bleibt erhalten.'; }
  solutionHtml() {
    return `${CodeBlock.html(this.config.solution, { label: 'Musterlösung' })}${this.config.explanation ? `<div class="explain">${this.config.explanation}</div>` : ''}`;
  }
}
