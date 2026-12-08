/**
 * Collapsible "Formel1DB" reference: diagram (zoom in a modal <dialog>) and the table list
 * with columns, PK and FK links. Needs F1_SCHEMA.
 */
const SchemaPanel = {
  mount(container) {
    const esc = PlsqlLab.esc;
    const tables = F1_SCHEMA.filter((t) => t.table);
    container.innerHTML = `
      <details class="schema-panel card">
        <summary><span class="eyebrow">Nachschlagen</span> Formel1DB – Tabellen und Spalten</summary>
        <div class="schema-body">
          <button type="button" class="schema-thumb" aria-haspopup="dialog">
            <img src="assets/img/formel1db.png" alt="Datenbankdiagramm der Formel1DB mit den Tabellen ${tables.map((t) => t.table).join(', ')}" loading="lazy" decoding="async" width="1844" height="1642">
            <span class="small">Diagramm vergrößern</span>
          </button>
          <div class="schema-tables">${tables.map((t) => `
            <section class="schema-table" id="schema-${t.table}" aria-label="Tabelle ${t.table}">
              <h4>${esc(t.table)}</h4>
              <ul>${t.columns.map((c) => `<li>
                <code class="${c.pk ? 'pk' : ''}">${esc(c.name)}</code>
                <span class="ctype">${esc(c.type)}${c.nullable ? '' : ' · NOT NULL'}</span>
                ${c.pk ? '<span class="pill">PK</span>' : ''}
                ${c.fk ? `<a class="pill fk" href="#schema-${c.fk.split('.')[0]}">FK → ${esc(c.fk)}</a>` : ''}
              </li>`).join('')}</ul>
            </section>`).join('')}
          </div>
        </div>
      </details>
      <dialog class="schema-dialog" aria-label="Datenbankdiagramm Formel1DB">
        <form method="dialog"><button class="btn" type="submit" autofocus>Schließen</button></form>
        <img src="assets/img/formel1db.png" alt="Datenbankdiagramm der Formel1DB" width="1844" height="1642">
      </dialog>`;
    const dlg = container.querySelector('dialog');
    container.querySelector('.schema-thumb').addEventListener('click', () => dlg.showModal());
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    container.querySelectorAll('a.fk').forEach((a) => a.addEventListener('click', (e) => {
      const target = container.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ block: 'nearest', behavior: PlsqlLab.reduceMotion() ? 'instant' : 'smooth' });
      target.classList.add('flash');
      setTimeout(() => target.classList.remove('flash'), 1200);
    }));
  },
};
