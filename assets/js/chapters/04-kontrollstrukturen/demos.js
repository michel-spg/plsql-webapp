/* Chapter 04 · Control Statements – step animations (part 1). */
(() => {
  const IF = `DECLARE
    v_platz Ergebnis.E_Platz%TYPE;
BEGIN
    SELECT e_platz INTO v_platz
    FROM ergebnis
    WHERE e_r_id = 9 AND e_f_id = 3;
    IF v_platz IS NULL THEN
        dbms_output.put_line('Ausfall');
    ELSIF v_platz = 1 THEN
        dbms_output.put_line('Sieg!');
    ELSIF v_platz <= 3 THEN
        dbms_output.put_line('Podium (P' || v_platz || ')');
    ELSE
        dbms_output.put_line('P' || v_platz);
    END IF;
END;
/`;
  const SEL = `DECLARE
    v_reifen VARCHAR2(10) := 'Medium';
BEGIN
    CASE v_reifen
        WHEN 'Soft'   THEN dbms_output.put_line('schnell, hält kurz');
        WHEN 'Medium' THEN dbms_output.put_line('der Kompromiss');
        WHEN 'Hard'   THEN dbms_output.put_line('langsam, hält lange');
        ELSE dbms_output.put_line('unbekannte Mischung');
    END CASE;
END;
/`;
  const COND = `DECLARE
    v_dauer_ms NUMBER := 2400;
BEGIN
    CASE
        WHEN v_dauer_ms < 2500 THEN dbms_output.put_line('sehr schneller Stopp');
        WHEN v_dauer_ms < 4000 THEN dbms_output.put_line('normaler Stopp');
        ELSE dbms_output.put_line('langsamer Stopp');
    END CASE;
END;
/`;
  const FOR = `BEGIN
    FOR v_runde IN 1..3 LOOP
        dbms_output.put_line('Runde ' || v_runde);
    END LOOP;
END;
/`;
  const WHILE = `DECLARE
    v_runde NUMBER := 1;
BEGIN
    WHILE v_runde <= 3 LOOP
        dbms_output.put_line('Runde ' || v_runde);
        v_runde := v_runde + 1;
    END LOOP;
END;
/`;
  const LOOP = `DECLARE
    v_runde NUMBER := 1;
BEGIN
    LOOP
        dbms_output.put_line('Runde ' || v_runde);
        v_runde := v_runde + 1;
        EXIT WHEN v_runde > 3;
    END LOOP;
END;
/`;
  const NEST = `BEGIN
    <<aussen>>
    FOR v_i IN 1..3 LOOP
        FOR v_j IN 1..3 LOOP
            CONTINUE WHEN v_j = 2;
            EXIT aussen WHEN v_i = 2;
            dbms_output.put_line(v_i || '-' || v_j);
        END LOOP;
    END LOOP aussen;
END;
/`;
  const R3 = ['Runde 1', 'Runde 2', 'Runde 3'];

  const demos = [
    { id: 'd04-if', title: 'IF, ELSIF, ELSE', scenes: [
      { code: IF, highlight: [4, 5, 6], vars: { v_platz: '3' }, changed: ['v_platz'], output: [], caption: 'Wie ist Hamilton in Monaco 2024 ins Ziel gekommen? <code>v_platz</code> ist 3.' },
      { highlight: [7], vars: { v_platz: '3' }, output: [], caption: 'Die Bedingungen werden <b>von oben nach unten</b> geprüft. <code>v_platz IS NULL</code>? Nein. (Auf NULL prüft man mit <code>IS NULL</code>, nie mit <code>= NULL</code>.)' },
      { highlight: [9], vars: { v_platz: '3' }, output: [], caption: '<code>v_platz = 1</code>? Nein – weiter zum nächsten <code>ELSIF</code>.' },
      { highlight: [11, 12], vars: { v_platz: '3' }, output: ['Podium (P3)'], caption: '<code>v_platz &lt;= 3</code>? Ja – nur dieser Zweig läuft.' },
      { highlight: [15], vars: { v_platz: '3' }, output: ['Podium (P3)'], caption: 'Alle weiteren Zweige werden übersprungen, es geht nach <code>END IF;</code> weiter. Der <code>ELSE</code>-Zweig läuft nur, wenn keine Bedingung zutrifft.' },
    ] },
    { id: 'd04-case', title: 'CASE mit Selektor und mit Bedingungen', scenes: [
      { code: SEL, highlight: [4], vars: { v_reifen: "'Medium'" }, output: [], caption: '<b>CASE mit Selektor:</b> Nach <code>CASE</code> steht ein Ausdruck, die <code>WHEN</code>-Zweige vergleichen ihn mit einem Wert.' },
      { highlight: [5, 6], vars: { v_reifen: "'Medium'" }, output: ['der Kompromiss'], caption: "<code>'Soft'</code> passt nicht, <code>'Medium'</code> schon – der Zweig läuft, der Rest wird übersprungen." },
      { highlight: [8, 9], vars: { v_reifen: "'Medium'" }, output: ['der Kompromiss'], caption: 'Fehlt das <code>ELSE</code> und passt kein Zweig, löst Oracle <code>CASE_NOT_FOUND</code> (ORA-06592) aus. Die Anweisung endet mit <code>END CASE;</code>.' },
      { code: COND, highlight: [4], vars: { v_dauer_ms: '2400' }, output: [], caption: '<b>CASE mit Bedingungen:</b> Nach <code>CASE</code> steht nichts, jedes <code>WHEN</code> hat eine eigene Bedingung – wie bei <code>IF … ELSIF</code>.' },
      { highlight: [5], vars: { v_dauer_ms: '2400' }, output: ['sehr schneller Stopp'], caption: '2400 &lt; 2500 – der erste passende Zweig gewinnt. Dass auch 2400 &lt; 4000 stimmt, spielt keine Rolle mehr: Die <b>Reihenfolge</b> der WHEN zählt.' },
    ] },
    { id: 'd04-loops', title: 'FOR, WHILE und LOOP', scenes: [
      { code: FOR, highlight: [2], vars: { v_runde: '1' }, changed: ['v_runde'], output: [], caption: '<b>FOR:</b> Der Zähler wird <b>automatisch</b> deklariert und läuft von 1 bis 3. Ideal, wenn die Anzahl der Durchläufe vorher feststeht.' },
      { highlight: [3], vars: { v_runde: '1' }, output: ['Runde 1'], caption: 'Erster Durchlauf.' },
      { highlight: [2, 3], vars: { v_runde: '2' }, changed: ['v_runde'], output: ['Runde 1', 'Runde 2'], caption: 'Der Zähler wird um 1 erhöht – mit <code>REVERSE</code> würde er von 3 nach 1 zählen.' },
      { highlight: [4], vars: { v_runde: '3' }, output: R3, caption: 'Nach dem Durchlauf mit 3 endet die Schleife bei <code>END LOOP;</code>. Außerhalb gibt es <code>v_runde</code> nicht.' },
      { code: WHILE, highlight: [2, 4], vars: { v_runde: '1' }, changed: ['v_runde'], output: [], caption: '<b>WHILE:</b> Die Bedingung wird <b>vor</b> jedem Durchlauf geprüft. Den Zähler musst du selbst anlegen …' },
      { highlight: [5, 6], vars: { v_runde: '2' }, changed: ['v_runde'], output: ['Runde 1'], caption: '… und selbst erhöhen. Vergisst du das, läuft die Schleife endlos.' },
      { highlight: [4, 7], vars: { v_runde: '4' }, changed: ['v_runde'], output: R3, caption: 'Bei <code>v_runde = 4</code> ist die Bedingung falsch – die Schleife endet. Ist sie schon am Anfang falsch, läuft der Rumpf nie.' },
      { code: LOOP, highlight: [4, 5, 6], vars: { v_runde: '2' }, changed: ['v_runde'], output: ['Runde 1'], caption: '<b>LOOP:</b> Die einfache Schleife hat keine Bedingung – der Rumpf läuft mindestens einmal.' },
      { highlight: [7, 8], vars: { v_runde: '4' }, changed: ['v_runde'], output: R3, caption: 'Beendet wird sie nur mit <code>EXIT</code> bzw. <code>EXIT WHEN</code>. Fehlt das, läuft sie endlos. Faustregel: lieber FOR oder WHILE.' },
    ] },
    { id: 'd04-exit', title: 'Labels, CONTINUE und EXIT', scenes: [
      { code: NEST, highlight: [2, 3], vars: { v_i: '1' }, output: [], caption: 'Schleifen kann man verschachteln und mit <code>&lt;&lt;name&gt;&gt;</code> benennen. Die äußere heißt hier <code>aussen</code>.' },
      { highlight: [4, 7], vars: { v_i: '1', v_j: '1' }, changed: ['v_j'], output: ['1-1'], caption: '<code>v_j = 1</code>: weder <code>CONTINUE</code> noch <code>EXIT</code> greifen – Ausgabe.' },
      { highlight: [5], vars: { v_i: '1', v_j: '2' }, changed: ['v_j'], output: ['1-1'], caption: '<code>CONTINUE WHEN v_j = 2</code>: Der Rest des Durchlaufs wird übersprungen, weiter mit dem nächsten <code>v_j</code>.' },
      { highlight: [7], vars: { v_i: '1', v_j: '3' }, changed: ['v_j'], output: ['1-1', '1-3'], caption: '<code>v_j = 3</code>: Ausgabe. Dann ist die innere Schleife fertig.' },
      { highlight: [6, 9], vars: { v_i: '2', v_j: '1' }, changed: ['v_i', 'v_j'], output: ['1-1', '1-3'], caption: '<code>EXIT aussen WHEN v_i = 2</code> verlässt <b>beide</b> Schleifen auf einmal. Ein einfaches <code>EXIT</code> hätte nur die innere beendet.' },
      { highlight: [10], output: ['1-1', '1-3'], caption: 'Sparsam einsetzen: Viele <code>EXIT</code>/<code>CONTINUE</code> machen Schleifen schwer lesbar. <code>GOTO</code> gibt es auch – verwende es nicht.' },
    ] },
  ];
  globalThis.PLSQL_DEMOS = globalThis.PLSQL_DEMOS || {};
  globalThis.PLSQL_DEMOS['04'] = demos;
  if (typeof module !== 'undefined') module.exports = { demos };
})();
