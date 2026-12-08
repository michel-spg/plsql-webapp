/* Chapter 01 page entry point. */
PlsqlLab.mountChapter('01', { 'demo-block': 'd01-block', 'demo-ausgabe': 'd01-ausgabe' });

/* program types tree: tap a node to read about it */
(() => {
  const INFO = {
    root: 'PL/SQL-Programme bestehen immer aus Blöcken – anonym oder mit Namen.',
    anon: '<b>Anonyme Blöcke</b> haben keinen Namen und werden nicht gespeichert. Du schreibst sie direkt ins Tool, sie werden bei jeder Ausführung neu kompiliert. Damit startest du in Kapitel 01 und 02.',
    named: '<b>Benannte Blöcke</b> werden unter einem Namen in der Datenbank gespeichert, einmal kompiliert und beliebig oft aufgerufen.',
    proc: '<b>Prozeduren</b> führen eine Aktion aus und können über Parameter Werte hinein- und herausgeben. → Kapitel 03',
    func: '<b>Funktionen</b> liefern genau einen Wert zurück und lassen sich sogar in SQL verwenden. → Kapitel 03',
    trig: '<b>Trigger</b> laufen automatisch, wenn in einer Tabelle etwas passiert (INSERT, UPDATE, DELETE).',
    pack: '<b>Packages</b> fassen zusammengehörige Prozeduren und Funktionen zusammen – mit Spezifikation und Package Body.',
  };
  const tree = document.getElementById('ptree'), info = document.getElementById('pinfo');
  tree.addEventListener('click', (e) => {
    const b = e.target.closest('.pnode');
    if (!b) return;
    tree.querySelectorAll('.pnode').forEach((n) => n.setAttribute('aria-pressed', String(n === b)));
    info.innerHTML = INFO[b.dataset.info];
  });
})();
