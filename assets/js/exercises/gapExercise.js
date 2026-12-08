/**
 * Fill the gaps in a code snippet. Gaps are written as {{0}}, {{1}} … in config.code.
 * Config: code, accepted: string[][] (alternatives per gap), choices?: (string[]|null)[] (select instead of input)
 */
class GapExercise extends Exercise {
  renderBody(el) {
    const { code, choices = [] } = this.config;
    const parts = code.split(/\{\{(\d+)\}\}/);
    let html = '';
    parts.forEach((p, i) => {
      if (i % 2 === 0) { html += CodeBlock.highlightedLines(p).join('\n'); return; }
      const g = Number(p), label = `Lücke ${g + 1}`;
      const opts = choices[g];
      const size = Math.max(4, ...this.config.accepted[g].map((a) => a.length)) + 1;
      html += opts
        ? `<select class="gap" data-gap="${g}" aria-label="${label}" aria-invalid="false"><option value="">…</option>${opts.map((o) => `<option>${o}</option>`).join('')}</select>`
        : `<input class="gap" data-gap="${g}" aria-label="${label}" aria-invalid="false" size="${size}" spellcheck="false" autocapitalize="off" autocomplete="off">`;
    });
    el.innerHTML = `<pre class="code gapcode"><code>${html}</code></pre>`;
  }
  values() { return [...this.body.querySelectorAll('.gap')].sort((a, b) => a.dataset.gap - b.dataset.gap).map((g) => g.value); }
  evaluate() { return Grading.gaps(this.values(), this.config.accepted); }
  markWrong(wrong) { wrong.forEach((i) => { const g = this.body.querySelector(`[data-gap="${i}"]`); g.classList.add('is-wrong'); g.setAttribute('aria-invalid', 'true'); }); }
  applySolution() { this.body.querySelectorAll('.gap').forEach((g) => { g.value = this.config.accepted[g.dataset.gap][0]; }); }
}
