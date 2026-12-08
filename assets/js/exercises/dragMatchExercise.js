/**
 * Sort cards into categories. Drag a card onto a category, or tap a card and then a category
 * button (keyboard: Tab to the card, Enter, then Enter on the category).
 * Config: categories: [{id, label}], cards: [{id, label}], solution: {cardId: categoryId}
 */
class DragMatchExercise extends Exercise {
  renderBody(el) {
    const { categories, cards } = this.config;
    this.placement = {};
    this.selected = null;
    el.innerHTML = `
      <p class="small muted">Ziehe die Karten in die passende Gruppe – oder tippe eine Karte an und dann die Gruppe.</p>
      <div class="pool-head"><button type="button" class="zone-btn pool-btn" data-target="">↩ Zurück zu „nicht zugeordnet“</button></div>
      <ul class="pool" aria-label="Noch nicht zugeordnet" data-zone="">
        ${cards.map((c) => `<li><button type="button" class="mcard" data-card="${c.id}" aria-pressed="false">${c.label}</button></li>`).join('')}
      </ul>
      <div class="zones">${categories.map((c) => `
        <div class="zone" data-zone="${c.id}">
          <button type="button" class="zone-btn" data-target="${c.id}">${c.label}</button>
          <ul class="zone-cards" aria-label="${c.label}"></ul>
        </div>`).join('')}</div>
      <p class="visually-hidden" aria-live="polite" data-announce></p>`;
    el.querySelectorAll('.mcard').forEach((card) => {
      card.addEventListener('click', () => {
        if (card.dataset.justDragged) return;
        this.select(this.selected === card ? null : card);
      });
      DragDrop.draggableTo(card, `#${this.uid} [data-zone]`, (zone) => this.place(card, zone.dataset.zone));
    });
    el.querySelectorAll('.zone-btn').forEach((b) => b.addEventListener('click', () => { if (this.selected) this.place(this.selected, b.dataset.target); }));
    el.querySelector('.pool').addEventListener('click', (e) => { if (e.target === el.querySelector('.pool') && this.selected) this.place(this.selected, ''); });
  }
  select(card) {
    this.body.querySelectorAll('.mcard').forEach((c) => c.setAttribute('aria-pressed', String(c === card)));
    this.selected = card;
    this.body.classList.toggle('picking', !!card);
  }
  place(card, zoneId) {
    const target = zoneId ? this.body.querySelector(`.zone[data-zone="${zoneId}"] .zone-cards`) : this.body.querySelector('.pool');
    const li = card.closest('li');
    DragDrop.flip([...this.body.querySelectorAll('.mcard')], () => target.appendChild(li));
    if (zoneId) this.placement[card.dataset.card] = zoneId; else delete this.placement[card.dataset.card];
    card.classList.remove('is-wrong');
    this.select(null);
    const label = zoneId ? this.config.categories.find((c) => c.id === zoneId).label : 'nicht zugeordnet';
    this.body.querySelector('[data-announce]').textContent = `${card.textContent} → ${label}`;
    card.focus({ preventScroll: true });
  }
  evaluate() { return Grading.match(this.placement, this.config.solution); }
  markWrong(wrong) { wrong.forEach((id) => this.body.querySelector(`[data-card="${id}"]`)?.classList.add('is-wrong')); }
  applySolution() {
    Object.entries(this.config.solution).forEach(([cardId, zoneId]) => {
      const card = this.body.querySelector(`[data-card="${cardId}"]`);
      this.body.querySelector(`.zone[data-zone="${zoneId}"] .zone-cards`).appendChild(card.closest('li'));
      this.placement[cardId] = zoneId;
    });
  }
}
