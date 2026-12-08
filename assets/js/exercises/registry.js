/** Maps catalog "type" to the exercise class and mounts a whole catalog. */
const ExerciseRegistry = {
  types: { choice: ChoiceQuiz, match: DragMatchExercise, gap: GapExercise, order: OrderLinesExercise, output: PredictOutputExercise, bug: FindBugExercise, code: CodeExercise },
  mountAll(container, catalog) {
    return catalog.map((cfg) => {
      const Type = this.types[cfg.type];
      if (!Type) throw new Error(`Unbekannter Übungstyp: ${cfg.type}`);
      const art = document.createElement('article');
      container.appendChild(art);
      return new Type(art, cfg).mount();
    });
  },
};

/* Copy buttons (Modern Web Guidance "copy-button"): Invoker Commands with click fallback. */
(() => {
  const timers = new WeakMap();
  function report(button, ok) {
    const tip = button.nextElementSibling;
    clearTimeout(timers.get(button));
    button.removeAttribute('data-copied'); button.removeAttribute('data-failed');
    tip.textContent = '';
    button.setAttribute(ok ? 'data-copied' : 'data-failed', '');
    requestAnimationFrame(() => { tip.textContent = ok ? 'Kopiert' : 'Kopieren fehlgeschlagen'; });
    timers.set(button, setTimeout(() => { button.removeAttribute('data-copied'); button.removeAttribute('data-failed'); tip.textContent = ''; }, 2000));
  }
  async function copy(button, target) {
    const text = target.innerText.trim();
    if (!text) return;
    try { await navigator.clipboard.writeText(text); report(button, true); } catch { report(button, false); }
  }
  if ('CommandEvent' in window) {
    document.addEventListener('command', (e) => { if (e.command === '--copy') copy(e.source, e.target); }, true);
  } else {
    document.addEventListener('click', (e) => {
      if (e.defaultPrevented) return;
      const b = e.target.closest('button[command="--copy"]');
      const t = b && document.getElementById(b.getAttribute('commandfor'));
      if (t) copy(b, t);
    });
  }
})();
