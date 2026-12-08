/** Single or multiple choice. Config: options: string[] (HTML), correct: number[], multi?: boolean */
class ChoiceQuiz extends Exercise {
  renderBody(el) {
    const type = this.config.multi ? 'checkbox' : 'radio';
    el.innerHTML = `<fieldset class="choices"><legend class="visually-hidden">${this.config.multi ? 'Mehrere Antworten möglich' : 'Eine Antwort'}</legend>
      ${this.config.options.map((o, i) => `<label class="choice"><input type="${type}" name="${this.uid}-c" value="${i}"><span>${o}</span></label>`).join('')}
    </fieldset>${this.config.multi ? '<p class="small muted">Mehrere Antworten können richtig sein.</p>' : ''}`;
  }
  answer() { return [...this.body.querySelectorAll('input:checked')].map((i) => Number(i.value)); }
  evaluate() { return Grading.choice(this.answer(), this.config.correct); }
  /* only mark wrongly ticked options – marking missed correct ones would give the answer away */
  markWrong(wrong) { const picked = this.answer(); wrong.filter((i) => picked.includes(i)).forEach((i) => this.body.querySelectorAll('.choice')[i]?.classList.add('is-wrong')); }
  applySolution() { this.body.querySelectorAll('input').forEach((i) => { i.checked = this.config.correct.includes(Number(i.value)); }); }
}
