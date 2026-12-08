/** Predict what dbms_output prints. Config: code, expected (lines separated by \n) */
class PredictOutputExercise extends Exercise {
  renderBody(el) {
    const rows = Math.max(2, this.config.expected.split('\n').length + 1);
    el.innerHTML = `${CodeBlock.html(this.config.code, { numbers: true })}
      <label class="out-label" for="${this.uid}-out">Deine Vorhersage für die DBMS_OUTPUT-Ausgabe</label>
      <textarea id="${this.uid}-out" class="out-input" rows="${rows}" spellcheck="false" autocapitalize="off" autocomplete="off" aria-invalid="false"></textarea>`;
  }
  evaluate() { return Grading.output(this.body.querySelector('textarea').value, this.config.expected); }
  markWrong() { const t = this.body.querySelector('textarea'); t.classList.add('is-wrong'); t.setAttribute('aria-invalid', 'true'); }
  applySolution() { this.body.querySelector('textarea').value = this.config.expected; }
}
