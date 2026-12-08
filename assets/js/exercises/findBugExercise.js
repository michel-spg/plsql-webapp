/**
 * Find the faulty line(s) and name the kind of error.
 * Config: code, bugLines: number[] (1-based), kinds: string[], expectedKind: string
 */
class FindBugExercise extends Exercise {
  renderBody(el) {
    const lines = CodeBlock.highlightedLines(this.config.code);
    el.innerHTML = `
      <p class="small muted">Tippe auf die fehlerhafte Zeile und wähle dann die Fehlerart.</p>
      <div class="buglines code" role="group" aria-label="Codezeilen">${lines.map((l, i) =>
        `<button type="button" class="bugline" data-line="${i + 1}" aria-pressed="false"><span class="ln">${i + 1}</span><code>${l || ' '}</code></button>`).join('')}</div>
      <fieldset class="choices"><legend>Fehlerart</legend>
        ${this.config.kinds.map((k) => `<label class="choice"><input type="radio" name="${this.uid}-kind" value="${k.replace(/"/g, '&quot;')}"><span>${k}</span></label>`).join('')}
      </fieldset>`;
    el.querySelectorAll('.bugline').forEach((b) => b.addEventListener('click', () => b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'))));
  }
  selected() { return [...this.body.querySelectorAll('.bugline[aria-pressed="true"]')].map((b) => Number(b.dataset.line)); }
  kind() { return this.body.querySelector('input:checked')?.value ?? ''; }
  evaluate() { return Grading.bug(this.selected(), this.config.bugLines, this.kind(), this.config.expectedKind); }
  markWrong(wrong) { wrong.forEach((n) => { const b = this.body.querySelector(`.bugline[data-line="${n}"]`); if (b?.getAttribute('aria-pressed') === 'true') b.classList.add('is-wrong'); }); }
  applySolution() {
    this.body.querySelectorAll('.bugline').forEach((b) => b.setAttribute('aria-pressed', String(this.config.bugLines.includes(Number(b.dataset.line)))));
    this.body.querySelectorAll('input').forEach((i) => { i.checked = i.value === this.config.expectedKind; });
  }
}
