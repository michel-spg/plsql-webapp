/**
 * Step-by-step explanation that can go forwards and backwards (after mis-labor).
 * Builds its own controls; every scene describes the complete visible state, so jumping works.
 * The renderer receives the scene with `code` carried forward from the previous scene if omitted.
 */
class SceneStepper {
  /**
   * @param {HTMLElement} root
   * @param {object[]} scenes
   * @param {{onRender: (scene: object, index: number) => void, onComplete?: () => void, label?: string}} opts
   */
  constructor(root, scenes, opts) {
    this.root = root;
    this.scenes = SceneStepper.carry(scenes);
    this.opts = opts;
    this.index = 0;
    this.timer = null;
    this.completed = false;
  }

  static carry(scenes) {
    let code;
    return scenes.map((s) => { code = s.code ?? code; return { ...s, code }; });
  }

  init() {
    const n = this.scenes.length;
    const controls = document.createElement('div');
    controls.className = 'stepper-controls';
    controls.innerHTML = `
      <button type="button" class="btn ghost" data-act="first" aria-label="Zum Anfang">⏮</button>
      <button type="button" class="btn" data-act="prev">‹ Zurück</button>
      <span class="step-count" aria-live="off"><span data-cur>1</span> / ${n}</span>
      <button type="button" class="btn primary" data-act="next">Weiter ›</button>
      <button type="button" class="btn ghost" data-act="play">▶ Automatisch</button>
      <div class="step-dots" role="group" aria-label="Schritte">${this.scenes.map((s, i) =>
        `<button type="button" class="step-dot" data-i="${i}" aria-label="Schritt ${i + 1}"></button>`).join('')}</div>`;
    this.root.appendChild(controls);
    const act = (name, fn) => controls.querySelector(`[data-act="${name}"]`).addEventListener('click', fn);
    act('first', () => { this.stop(); this.go(0); });
    act('prev', () => { this.stop(); this.go(this.index - 1); });
    act('next', () => { this.stop(); this.go(this.index + 1); });
    act('play', () => (this.timer ? this.stop() : this.play()));
    controls.querySelector('.step-dots').addEventListener('click', (e) => {
      const d = e.target.closest('.step-dot');
      if (d) { this.stop(); this.go(Number(d.dataset.i)); }
    });
    this.root.addEventListener('keydown', (e) => {
      if (e.target.matches('input, select, textarea')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); this.stop(); this.go(this.index + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); this.stop(); this.go(this.index - 1); }
    });
    this.controls = controls;
    this.go(0, true);
    return this;
  }

  go(i, initial = false) {
    const next = Math.max(0, Math.min(this.scenes.length - 1, i));
    if (next === this.index && !initial) return;
    this.index = next;
    this.opts.onRender(this.scenes[next], next);
    this.update();
    if (next === this.scenes.length - 1 && !this.completed) { this.completed = true; this.opts.onComplete?.(); }
  }

  play() {
    if (PlsqlLab.reduceMotion()) { this.go(this.index + 1); return; }
    if (this.index === this.scenes.length - 1) this.go(0);
    const tick = () => {
      if (this.index >= this.scenes.length - 1) return this.stop();
      this.timer = setTimeout(() => { this.go(this.index + 1); tick(); }, this.scenes[this.index].duration || 3500);
    };
    this.timer = -1;
    tick();
    this.update();
  }

  stop() {
    if (this.timer && this.timer !== -1) clearTimeout(this.timer);
    this.timer = null;
    this.update();
  }

  update() {
    const c = this.controls, last = this.scenes.length - 1;
    c.querySelector('[data-act="first"]').disabled = this.index === 0;
    c.querySelector('[data-act="prev"]').disabled = this.index === 0;
    c.querySelector('[data-act="next"]').disabled = this.index === last;
    // keep keyboard focus inside the controls when the focused button just became disabled
    const f = document.activeElement;
    if (f && f.disabled && c.contains(f)) c.querySelector(f.dataset.act === 'next' ? '[data-act="prev"]' : '[data-act="next"]').focus();
    c.querySelector('[data-act="play"]').textContent = this.timer ? '⏸ Pause' : '▶ Automatisch';
    c.querySelector("[data-cur]").textContent = this.index + 1;
    c.querySelectorAll('.step-dot').forEach((d, i) => {
      d.classList.toggle('current', i === this.index);
      d.classList.toggle('seen', i < this.index);
      if (i === this.index) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current');
    });
  }
}
